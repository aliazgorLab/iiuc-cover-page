# Website feedback

The website posts a name, message, and stable report ID to `/api/feedback`.
The Vercel function forwards them to a standalone Apps Script web app. The
script records them on the **Website Feedback** tab and emails the spreadsheet
owner. An email failure leaves the report pending for the next ten-minute retry.

1. Create a standalone Apps Script project under the account that owns the
   destination spreadsheet. Copy `Code.gs` into it.
2. In **Project Settings → Script properties**, set `FEEDBACK_SHEET_ID` to
   the destination spreadsheet ID. Run `setupFeedback` and authorize the script.
3. Deploy a **Web app** that executes as the owner and accepts requests from
   **Anyone**. Keep the deployment URL in the server-side `FEEDBACK_SCRIPT_URL`
   environment variable on Vercel. Redeploy the website after setting it.
4. For local Vite development, set the same variable in `frontend/.env.local`
   using a test deployment. Submit a test report and check its row and email.

The response spreadsheet can be restricted to its owner. Students only need
the public website. Updating an existing script deployment requires selecting
a new version under **Manage deployments**.
