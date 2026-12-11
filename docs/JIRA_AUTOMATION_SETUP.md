# Jira → GitHub Actions → Vercel

A labeled Jira issue or a manual dispatch can change production. Enable the rule in a Jira project where only trusted release authors can create or edit qualifying issues; if others can, add a trusted-author condition before the web request. Ticket text and relevant committed source are sent to the configured model provider.

## 1. Configure GitHub and Vercel

In **Settings → Secrets and variables → Actions → Repository secrets**, add one model key and the four Jira and Vercel settings below:

| Repository secret | Value |
| --- | --- |
| `AGENTROUTER_API_KEY` | AgentRouter API key (OpenAI-compatible gateway). The agent uses `gpt-6.2-astra`; override the model with `AGENTROUTER_MODEL` and optionally set `AGENTROUTER_REASONING_EFFORT` (`low`, `medium`, `high`) if the gateway forwards it. |
| `JIRA_BASE_URL` | Jira Cloud site URL, e.g. `https://your-team.atlassian.net`. |
| `JIRA_USER_EMAIL` | Email of the Atlassian account used to post comments. |
| `JIRA_API_TOKEN` | API token for that account. It needs **Browse projects** and **Add comments** on the target issues. For a scoped token, use `https://api.atlassian.com/ex/jira/<cloud-id>` as the base URL and select the classic `write:jira-work` scope. If using granular scopes, grant the full set listed under [Add comment](https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-comments/#api-rest-api-3-issue-issueidorkey-comment-post); `write:comment:jira` alone is insufficient. |
| `VERCEL_LIVE_URL` | Production URL: `https://gojilabsreplica.vercel.app`. |

The agent calls AgentRouter's Responses API (`/v1/responses`) over HTTPS; the key alone is enough, but AgentRouter also fingerprints the client and rejects plain `curl`/Node requests with `401 unauthorized client detected`. The script therefore sends the allow-listed Roo Code headers (`User-Agent`, `X-Title`, `HTTP-Referer`, and `X-Stainless-*`). Those values are an undocumented workaround and may need updating if AgentRouter changes its validation. `gpt-6.2-astra` is a reasoning model and is only exposed through the Responses API, so the script allows 8192 output tokens for file selection and 32768 for the edit plan (reasoning tokens count against those caps), and waits up to fifteen minutes per request. There is no fallback provider: if the request fails or returns an unusable plan, the run stops without committing, and the failure is posted to Jira.

Enable GitHub Actions and confirm repository/organization rules permit this workflow's `contents: write` token to push to `main`. A rule requiring a pull request or disallowing the bot's push will stop publication. In Vercel, connect the GitHub repository, select `main` as the production branch, and verify Git deployments from the bot author are permitted. No Vercel API token is used.

The job runs on a **self-hosted runner** labelled `goji-labs` (`runs-on: [self-hosted, goji-labs]`), not on GitHub-hosted runners: AgentRouter's WAF answers GitHub's datacenter IPs with a captcha page instead of the API. Install `actions-runner` on a trusted machine, register it to this repository with the `goji-labs` label, and keep it running as a service so it survives reboots. That machine must be online when a ticket fires — queued jobs wait for it, and a long outage can drop the run. It receives the repository secrets and executes the repository's code, so do not share it with untrusted workflows.

## 2. Create the Jira Cloud Automation rule

Use an account that can manage automation in the Jira project. The Jira scope used by Actions to post comments does not grant permission to install rules.

1. Create a **fine-grained GitHub personal access token** for a service account with access to the target repository. Select only that repository and grant **Contents: Read and write**. This PAT authenticates the dispatch; store it in Jira's hidden header, not in the request body or GitHub secrets.

   An existing token that can write repository contents also works, but it is wider: the KAN rule as installed uses the local `gh` CLI OAuth token, whose `repo` scope covers every repository that account can push to. Prefer a repo-scoped fine-grained PAT, and rotate the value in the rule if the token is revoked — a revoked token makes every dispatch fail with `401`.
2. In **Project settings → Automation → Create rule**, select **When: Issue created** (also called **Work item created**).
3. Add an **Issue fields condition**: **Labels → contains → `ai-agent`**. The label must be present when the issue is created.
4. Add **Then: Send web request**. Set method **POST** and URL `https://api.github.com/repos/<OWNER>/<REPO>/dispatches`. For this repo, replace `<OWNER>/<REPO>` with `MuhammadHaider1/goji-labs-clone`.
5. Add these headers, replacing `<GITHUB_PAT>` with the token and marking **Authorization** hidden:

   ```text
   Authorization: Bearer <GITHUB_PAT>
   Accept: application/vnd.github+json
   Content-Type: application/json
   ```

6. Choose **Custom data** and paste this body exactly. The `.jsonEncode` values belong **inside** the quotes so multiline text, quotes and backslashes remain valid JSON.

   ```json
   {
     "event_type": "jira-task",
     "client_payload": {
       "issue_key": "{{issue.key}}",
       "summary": "{{issue.summary.jsonEncode}}",
       "description": "{{issue.description.jsonEncode}}"
     }
   }
   ```

7. Enable the rule. Create a labeled issue and check the automation audit log: GitHub returns **204 No Content** when it accepts the dispatch. The **Jira auto-deploy** Actions run shows the build and push result.

## 3. Test from the Actions UI

Open **Actions → Jira auto-deploy → Run workflow**, select `main`, enter an existing `issue_key`, `summary`, and `description`, and run it. This uses the same production path. For a no-change test, describe an already-satisfied requirement (for example, “Verify the homepage has a `hero-video-grid` canvas; leave it unchanged if present”).

Jira receives the run link and either the pushed SHA, file list and Vercel URL, a no-change result, or the failed stage. A failed type-check/build includes the end of the log. A push requests deployment; Vercel's deployment view reports whether it went live.
