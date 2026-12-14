import { createSupabaseAuthClient, getSupabaseClient } from '../config/db.js';

async function findAuthUserByEmail(email) {
  const supabase = getSupabaseClient();
  const normalizedEmail = email.trim().toLowerCase();

  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;

    const users = data?.users || [];
    const match = users.find((user) => user.email?.toLowerCase() === normalizedEmail);
    if (match) return match;
    if (users.length < 1000) return null;
  }

  throw new Error('Could not locate the Supabase Auth user.');
}

export async function createSupabaseSessionForAppUser(appUser) {
  if (!appUser?.id || !appUser?.email) {
    throw new Error('A verified Oxro account is required.');
  }

  const supabase = getSupabaseClient();
  let authUser = await findAuthUserByEmail(appUser.email);

  if (!authUser) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: appUser.email.trim().toLowerCase(),
      email_confirm: true,
      user_metadata: { oxro_user_id: appUser.id }
    });

    if (error) {
      authUser = await findAuthUserByEmail(appUser.email);
      if (!authUser) throw error;
    } else {
      authUser = data.user;
    }
  }

  const { data: linkData, error: linkError } = await supabase.auth.admin.generateLink({
    type: 'magiclink',
    email: appUser.email.trim().toLowerCase()
  });
  if (linkError) throw linkError;

  const tokenHash = linkData?.properties?.hashed_token;
  if (!tokenHash) throw new Error('Supabase did not return a sign-in token.');

  const authClient = createSupabaseAuthClient();
  const { data: sessionData, error: sessionError } = await authClient.auth.verifyOtp({
    token_hash: tokenHash,
    type: 'magiclink'
  });
  if (sessionError) throw sessionError;
  if (!sessionData.session) throw new Error('Supabase did not create an authenticated session.');

  return sessionData.session;
}