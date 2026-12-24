# Getting this project into your GitHub repo — from your phone

Your repo `tchamo64-commits/dha-project` is **private**, so nothing can be pushed to it without your
credentials. Pick whichever route suits you.

---

## Route A — Let me push it for you (fastest, keeps the full commit history)

You create a short-lived token, paste it here, I push, you delete the token. Takes ~2 minutes.

1. On your phone, open **github.com** → tap your avatar → **Settings**
2. Scroll to the bottom → **Developer settings**
3. **Personal access tokens** → **Fine-grained tokens** → **Generate new token**
4. Fill in:
   - **Token name:** `dha-upload` (anything)
   - **Expiration:** `7 days` (or shorter)
   - **Repository access:** *Only select repositories* → **dha-project**
   - **Repository permissions** → **Contents** → **Read and write**
     (Metadata is added automatically as *Read-only*)
5. Tap **Generate token** and copy it — it starts with `github_pat_...`
6. Paste it in the chat. I will run the push for you.
7. **Immediately after** I confirm the push: go back to that token page → **Delete** / **Revoke**.

> Treat that token like a password while it exists: it can write to that repository until revoked.
> Do not paste a token that has access to *all* your repositories.

If fine-grained tokens give you trouble, the classic token works too:
*Settings → Developer settings → Tokens (classic) → Generate new token → tick `repo` → Generate.*

---

## Route B — Download the ZIP and upload it yourself

1. Download **`dha-project.zip`** from this workspace to your phone (it is offered as a download).
2. **Unzip it** on the phone:
   - **iPhone:** Files app → tap the zip → it extracts to a folder next to it.
   - **Android:** Files by Google → tap the zip → **Extract**.
3. Open **github.com/tchamo64-commits/dha-project** in your browser.
4. Tap **Add file** → **Upload files**.

⚠️ The GitHub web uploader does **not** accept folders on mobile browsers — you would have to upload
the root files and then the contents of every folder (`src/`, `assets/`, `docs/`, `functions/`) by hand,
preserving the folder structure. It works, but it is slow and easy to get wrong for ~240 files.

**Better on a phone, if you go this route:** install a Git client app instead of using the browser:

- **iPhone — Working Copy** (free tier): clone `dha-project`, then *Files app → share the unzipped
  folder → "Copy to Working Copy"*, commit, push. This keeps the folder structure and history.
- **Android — MGit** or **Termux** (`pkg install git`): `git clone` your repo, copy the unzipped files
  into the clone folder, then `git add -A && git commit -m "feat: DHA app" && git push`.

---

## Route C — Wait until you have a computer

From any computer with Git installed:

```bash
git clone https://github.com/tchamo64-commits/dha-project.git
# copy the unzipped files into that folder, then:
git add -A
git commit -m "feat: Daily Health Assistant Expo app with Firebase"
git push
```

This is the most reliable option for a project this size.

---

## After the code is on GitHub — how to actually run the app on your phone

The repository alone is not a phone app; you need to build it or run it through Expo.

**Quickest (needs a computer on the same Wi-Fi):**
```bash
npm install --legacy-peer-deps
npx expo start
```
Then scan the QR code with the **Expo Go** app.

**Without a computer:** use **EAS Build** (Expo's cloud builder) from the browser — connect the GitHub
repo at expo.dev, then build an installable Android APK. That needs an Expo account (free tier is
enough for a debug/APK build) and takes a few minutes in the cloud.

Meanwhile, the **live preview in this workspace** (port 8080) lets you click through the whole app on
your phone right now — it runs in demo mode, so no Firebase keys are required.
