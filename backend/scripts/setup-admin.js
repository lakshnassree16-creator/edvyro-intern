const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const db = require("../config/db");
const { getSupabaseAdminClient, getSupabaseUrl, isAdminAuthConfigured } = require("../config/supabase");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

async function findAuthUserByEmail(supabaseAdmin, targetEmail) {
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage });
    if (error) {
      throw new Error(`Failed to list Supabase Auth users: ${error.message}`);
    }

    const users = data && Array.isArray(data.users) ? data.users : [];
    const found = users.find((u) => (u.email || "").trim().toLowerCase() === targetEmail);
    if (found) {
      return found;
    }

    if (users.length < perPage) {
      return null;
    }
    page += 1;
  }
}

async function runSetup() {
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";

  if (!adminEmail || !EMAIL_REGEX.test(adminEmail)) {
    console.error("Error: Valid ADMIN_EMAIL must be set in backend/.env.");
    process.exitCode = 1;
    return;
  }

  if (!adminPassword || adminPassword.length < 8) {
    console.error("Error: ADMIN_PASSWORD (minimum 8 characters) must be set in backend/.env.");
    process.exitCode = 1;
    return;
  }

  if (!isAdminAuthConfigured()) {
    console.error(
      "Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured in backend/.env before running setup:admin."
    );
    process.exitCode = 1;
    return;
  }

  const supabaseAdmin = getSupabaseAdminClient();
  console.log(`Checking predefined admin account in Supabase Auth (${getSupabaseUrl()})...`);

  let authUser = await findAuthUserByEmail(supabaseAdmin, adminEmail);

  if (authUser) {
    console.log(`Admin auth account already exists for ${adminEmail} (ID: ${authUser.id}).`);
    const currentAppRole = authUser.app_metadata && authUser.app_metadata.role;
    if (currentAppRole !== "admin") {
      const { data: updated, error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(
        authUser.id,
        {
          app_metadata: { ...(authUser.app_metadata || {}), role: "admin" },
          email_confirm: true
        }
      );
      if (updateErr) {
        throw new Error(`Failed to verify admin metadata: ${updateErr.message}`);
      }
      authUser = updated.user || authUser;
    }
  } else {
    const { data: created, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: {
        full_name: "FirstStep Admin"
      },
      app_metadata: {
        role: "admin"
      }
    });

    if (createErr || !created || !created.user) {
      throw new Error(`Failed to create admin auth user: ${createErr?.message || "Unknown error"}`);
    }

    authUser = created.user;
    console.log(`Created predefined admin account for ${adminEmail} (ID: ${authUser.id}).`);
  }

  await db.query(
    `INSERT INTO public.profiles (id, email, full_name, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (id) DO UPDATE
     SET email = EXCLUDED.email,
         role = 'admin',
         updated_at = NOW()`,
    [authUser.id, adminEmail, "FirstStep Admin"]
  );

  console.log(`Verified admin profile role in public.profiles for ${adminEmail}.`);
}

runSetup()
  .catch((err) => {
    console.error("Admin setup failed:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.pool.end().catch(() => {});
  });
