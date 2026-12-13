# TalkMora authentication provider setup

The app implements passwordless email OTP, SMS phone OTP, and Google OAuth in Supabase Auth. These dashboard settings are required before the live providers can deliver codes or complete OAuth.

## 1. Email OTP (not a confirmation link)

1. Open Supabase Dashboard → Authentication → Email Templates.
2. Open the **Magic Link** template.
3. Replace the link-oriented body with an OTP message that includes the token variable:

   ```html
   <h2>Your TalkMora sign-in code</h2>
   <p>Enter this one-time code in TalkMora:</p>
   <h1>{{ .Token }}</h1>
   <p>This code is private. Do not share it with anyone.</p>
   ```

4. Save the template. Supabase's email OTP and magic-link flow share this template; the app uses `signInWithOtp` followed by `verifyOtp(type: 'email')`.

## 2. Phone number OTP (SMS)

1. Open Authentication → Providers → Phone and enable phone authentication.
2. Configure a supported SMS provider (for example Twilio, Twilio Verify, Vonage, or MessageBird) and its credentials in the Supabase dashboard.
3. Confirm the provider supports delivery to the countries where TalkMora will launch, including Bangladesh (+880).
4. Keep OTP expiry and request limits enabled. Do not put SMS provider secrets in the frontend or GitHub repository.

**Cost note:** Supabase Auth does not provide a free built-in SMS gateway. The SMS provider may charge per message or verification.

## 3. Google sign-in

1. Open Authentication → Providers → Google and enable it.
2. Add the Google OAuth Client ID and Client Secret from Google Cloud Console.
3. Add the Supabase callback URL shown in the provider setup to the Google OAuth client's authorized redirect URIs.
4. In Authentication → URL Configuration, allow the TalkMora public app URL:
   `https://sizakhan0.github.io/talkmora/`

## 4. Redirect URL

Keep the public GitHub Pages URL in Supabase's allowed redirect URLs. OAuth returns to the app root; email and SMS OTP verification happens inside the app and does not depend on an email confirmation link.

## 5. Verification checklist

- Email: request code → receive six-digit email OTP → verify → session created.
- Phone: request code → receive SMS OTP → verify → session created.
- Google: OAuth consent → return to TalkMora → session created.
- Confirm a new Auth user receives a matching `profiles` and `user_settings` row.
- Test both a new identity and an existing identity without modifying or deleting existing user data.
