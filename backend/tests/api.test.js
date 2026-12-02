const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { PassThrough } = require("node:stream");

// Mock db and supabase config modules before requiring server.js
const dbModulePath = require.resolve("../config/db");
const supabaseModulePath = require.resolve("../config/supabase");

const state = {
  profiles: new Map([
    [
      "student-uuid-1",
      {
        id: "student-uuid-1",
        email: "student1@example.com",
        full_name: "Aarav Patel",
        role: "student"
      }
    ],
    [
      "student-uuid-2",
      {
        id: "student-uuid-2",
        email: "student2@example.com",
        full_name: "Meera Nair",
        role: "student"
      }
    ],
    [
      "admin-uuid-1",
      {
        id: "admin-uuid-1",
        email: "admin@firststepboard.com",
        full_name: "FirstStep Admin",
        role: "admin"
      }
    ]
  ]),
  internships: [
    {
      id: 1,
      title: "Frontend UI Intern",
      company: "BrightCanvas Tech",
      domain: "Frontend Development",
      location: "Bengaluru",
      mode: "Remote",
      duration: "3 Months",
      skills: ["HTML5", "CSS3", "JavaScript"],
      description: "Build accessible responsive web pages and UI components.",
      openings: 3,
      created_by: "admin-uuid-1",
      created_at: "2026-12-01T10:00:00.000Z",
      updated_at: "2026-12-01T10:00:00.000Z"
    }
  ],
  applications: [],
  nextInternshipId: 2,
  nextApplicationId: 1
};

const tokenMap = new Map([
  ["student-token-1", { id: "student-uuid-1", email: "student1@example.com", user_metadata: { full_name: "Aarav Patel" } }],
  ["student-token-2", { id: "student-uuid-2", email: "student2@example.com", user_metadata: { full_name: "Meera Nair" } }],
  ["admin-token-1", { id: "admin-uuid-1", email: "admin@firststepboard.com", user_metadata: { full_name: "FirstStep Admin" } }]
]);

require.cache[dbModulePath] = {
  id: dbModulePath,
  filename: dbModulePath,
  loaded: true,
  exports: {
    pool: { end: async () => {} },
    testConnection: async () => true,
    isConfiguredConnectionString: () => true,
    async query(sql, params = []) {
      const normalized = sql.replace(/\s+/g, " ").trim();

      if (normalized === "SELECT 1") {
        return { rows: [{ "?column?": 1 }] };
      }

      if (normalized.startsWith("SELECT id, email, full_name, role, created_at, updated_at FROM public.profiles WHERE id = $1")) {
        const profile = state.profiles.get(params[0]);
        return { rows: profile ? [profile] : [] };
      }

      if (normalized.startsWith("INSERT INTO public.profiles")) {
        const [id, email, fullName] = params;
        if (!state.profiles.has(id)) {
          state.profiles.set(id, { id, email, full_name: fullName, role: "student" });
        }
        return { rows: [] };
      }

      if (normalized.includes("COUNT(*)::INT AS total_internships")) {
        const totalOpenings = state.internships.reduce((sum, i) => sum + i.openings, 0);
        return { rows: [{ total_internships: state.internships.length, total_openings: totalOpenings }] };
      }

      if (normalized.startsWith("SELECT DISTINCT domain FROM internships")) {
        const domains = [...new Set(state.internships.map((i) => i.domain))].sort();
        return { rows: domains.map((domain) => ({ domain })) };
      }

      if (normalized.startsWith("SELECT COUNT(*)::INT AS total FROM internships")) {
        let filtered = [...state.internships];
        if (normalized.includes("LOWER(domain) = LOWER")) {
          const dom = params[params.length - 1].toLowerCase();
          filtered = filtered.filter((i) => i.domain.toLowerCase() === dom);
        }
        if (normalized.includes("ILIKE")) {
          const term = params[0].replace(/%/g, "").toLowerCase();
          filtered = filtered.filter(
            (i) =>
              i.title.toLowerCase().includes(term) ||
              i.company.toLowerCase().includes(term) ||
              i.domain.toLowerCase().includes(term)
          );
        }
        return { rows: [{ total: filtered.length }] };
      }

      if (normalized.includes("FROM internships") && normalized.includes("LIMIT")) {
        let filtered = [...state.internships];
        if (normalized.includes("LOWER(domain) = LOWER")) {
          const domIdx = normalized.includes("ILIKE") ? 1 : 0;
          const dom = params[domIdx].toLowerCase();
          filtered = filtered.filter((i) => i.domain.toLowerCase() === dom);
        }
        if (normalized.includes("ILIKE")) {
          const term = params[0].replace(/%/g, "").toLowerCase();
          filtered = filtered.filter(
            (i) =>
              i.title.toLowerCase().includes(term) ||
              i.company.toLowerCase().includes(term) ||
              i.domain.toLowerCase().includes(term)
          );
        }
        return { rows: filtered };
      }

      if (normalized.includes("FROM internships WHERE id = $1") || normalized.includes("FROM public.internships WHERE id = $1")) {
        const found = state.internships.find((i) => i.id === Number(params[0]));
        return { rows: found ? [found] : [] };
      }

      if (normalized.startsWith("INSERT INTO internships")) {
        const [title, company, domain, location, mode, duration, skills, description, openings, createdBy] = params;
        const created = {
          id: state.nextInternshipId++,
          title,
          company,
          domain,
          location,
          mode,
          duration,
          skills,
          description,
          openings,
          created_by: createdBy,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        state.internships.push(created);
        return { rows: [created] };
      }

      if (normalized.startsWith("UPDATE internships SET")) {
        const id = Number(params[9]);
        const idx = state.internships.findIndex((i) => i.id === id);
        if (idx === -1) return { rows: [] };
        const updated = {
          ...state.internships[idx],
          title: params[0],
          company: params[1],
          domain: params[2],
          location: params[3],
          mode: params[4],
          duration: params[5],
          skills: params[6],
          description: params[7],
          openings: params[8],
          updated_at: new Date().toISOString()
        };
        state.internships[idx] = updated;
        return { rows: [updated] };
      }

      if (normalized.startsWith("DELETE FROM internships WHERE id = $1")) {
        const id = Number(params[0]);
        const idx = state.internships.findIndex((i) => i.id === id);
        if (idx === -1) return { rows: [] };
        const [removed] = state.internships.splice(idx, 1);
        return { rows: [removed] };
      }

      if (normalized.startsWith("INSERT INTO public.applications")) {
        const [internshipId, studentId, applicantName, applicantEmail, relevantSkills, note] = params;
        const dup = state.applications.find(
          (a) => a.internship_id === internshipId && a.student_id === studentId
        );
        if (dup) {
          const err = new Error("duplicate key value violates unique constraint");
          err.code = "23505";
          throw err;
        }
        const created = {
          id: state.nextApplicationId++,
          internship_id: internshipId,
          student_id: studentId,
          applicant_name: applicantName,
          applicant_email: applicantEmail,
          relevant_skills: relevantSkills,
          note,
          status: "Pending",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        state.applications.push(created);
        return { rows: [created] };
      }

      if (normalized.includes("FROM public.applications a JOIN public.internships i")) {
        let rows = state.applications.map((a) => {
          const internship = state.internships.find((i) => i.id === a.internship_id) || {};
          return {
            ...a,
            internship_title: internship.title || "",
            company: internship.company || "",
            domain: internship.domain || "",
            location: internship.location || "",
            mode: internship.mode || "",
            duration: internship.duration || ""
          };
        });
        if (normalized.includes("WHERE a.student_id = $1")) {
          rows = rows.filter((r) => r.student_id === params[0]);
        } else if (normalized.includes("a.status = $1")) {
          rows = rows.filter((r) => r.status === params[0]);
        }
        return { rows };
      }

      if (normalized.startsWith("UPDATE public.applications SET status = $1")) {
        const [status, id] = params;
        const idx = state.applications.findIndex((a) => a.id === Number(id));
        if (idx === -1) return { rows: [] };
        state.applications[idx] = {
          ...state.applications[idx],
          status,
          updated_at: new Date().toISOString()
        };
        return { rows: [state.applications[idx]] };
      }

      throw new Error(`Unhandled mock SQL: ${normalized}`);
    }
  }
};

require.cache[supabaseModulePath] = {
  id: supabaseModulePath,
  filename: supabaseModulePath,
  loaded: true,
  exports: {
    getSupabaseUrl: () => "https://mock.supabase.co",
    isAuthConfigured: () => true,
    isAdminAuthConfigured: () => true,
    getSupabaseAnonClient: () => ({
      auth: {
        async getUser(token) {
          const user = tokenMap.get(token);
          if (!user) return { data: { user: null }, error: { message: "Invalid JWT" } };
          return { data: { user }, error: null };
        },
        async signUp({ email, options }) {
          const id = `new-student-${Date.now()}`;
          const user = { id, email, user_metadata: options?.data || {} };
          tokenMap.set(`token-${id}`, user);
          return {
            data: {
              user,
              session: { access_token: `token-${id}`, refresh_token: `refresh-${id}`, expires_at: 9999999999 }
            },
            error: null
          };
        },
        async signInWithPassword({ email, password }) {
          if (email === "admin@firststepboard.com" && password === "StrongAdminPass123!") {
            return {
              data: {
                user: tokenMap.get("admin-token-1"),
                session: { access_token: "admin-token-1", refresh_token: "admin-refresh-1", expires_at: 9999999999 }
              },
              error: null
            };
          }
          if (email === "student1@example.com" && password === "StudentPass123!") {
            return {
              data: {
                user: tokenMap.get("student-token-1"),
                session: { access_token: "student-token-1", refresh_token: "student-refresh-1", expires_at: 9999999999 }
              },
              error: null
            };
          }
          return { data: { user: null, session: null }, error: { message: "Invalid login credentials" } };
        }
      }
    }),
    getSupabaseAdminClient: () => ({})
  }
};

const app = require("../server");

async function api(urlPath, options = {}) {
  return new Promise((resolve, reject) => {
    const method = options.method || "GET";
    const bodyBuffer = options.body ? Buffer.from(options.body, "utf8") : null;
    const headers = {
      "content-type": "application/json",
      ...(bodyBuffer ? { "content-length": String(bodyBuffer.length) } : {}),
      ...Object.fromEntries(
        Object.entries(options.headers || {}).map(([k, v]) => [k.toLowerCase(), v])
      )
    };

    const req = new PassThrough();
    req.method = method;
    req.url = urlPath;
    req.originalUrl = urlPath;
    req.headers = headers;
    req.socket = { remoteAddress: "127.0.0.1" };
    req.connection = req.socket;

    const chunks = [];
    const resHeaders = {};
    const res = new EventEmitter();
    res.statusCode = 200;
    res.locals = {};
    res.setHeader = (k, v) => {
      resHeaders[k.toLowerCase()] = v;
    };
    res.getHeader = (k) => resHeaders[k.toLowerCase()];
    res.removeHeader = (k) => {
      delete resHeaders[k.toLowerCase()];
    };
    res.writeHead = (code, hdrs) => {
      res.statusCode = code;
      if (hdrs) {
        Object.entries(hdrs).forEach(([k, v]) => res.setHeader(k, v));
      }
      return res;
    };
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) res.write(chunk);
      const raw = Buffer.concat(chunks).toString("utf8");
      try {
        resolve({ status: res.statusCode, body: raw ? JSON.parse(raw) : null });
      } catch (err) {
        reject(err);
      }
    };

    app(req, res, (err) => {
      if (err) reject(err);
    });

    process.nextTick(() => {
      if (bodyBuffer) {
        PassThrough.prototype.push.call(req, bodyBuffer);
      }
      PassThrough.prototype.push.call(req, null);
    });
  });
}

test("Public internship browsing & categories work without auth", async () => {
  const listRes = await api("/api/internships");
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.success, true);
  assert.equal(listRes.body.data.length, 1);

  const metaRes = await api("/api/internships/meta");
  assert.equal(metaRes.status, 200);
  assert.ok(metaRes.body.data.supportedCategories.includes("AI/ML"));
  assert.ok(metaRes.body.data.supportedCategories.includes("Mobile App Development"));
});

test("Protected routes reject unauthenticated visitors with 401", async () => {
  const createRes = await api("/api/internships", { method: "POST", body: JSON.stringify({}) });
  assert.equal(createRes.status, 401);

  const applyRes = await api("/api/applications", { method: "POST", body: JSON.stringify({ internship_id: 1 }) });
  assert.equal(applyRes.status, 401);

  const myAppsRes = await api("/api/applications/my");
  assert.equal(myAppsRes.status, 401);

  const allAppsRes = await api("/api/applications");
  assert.equal(allAppsRes.status, 401);
});

test("Student signup ignores role=admin and forces student role", async () => {
  const res = await api("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      full_name: "Sneha Rao",
      email: "sneha@example.com",
      password: "Password123!",
      role: "admin"
    })
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.user.role, "student");
});

test("Admin login succeeds for admin and rejects students with 403", async () => {
  const adminRes = await api("/api/auth/admin/login", {
    method: "POST",
    body: JSON.stringify({ email: "admin@firststepboard.com", password: "StrongAdminPass123!" })
  });
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.body.data.user.role, "admin");

  const studentAttempt = await api("/api/auth/admin/login", {
    method: "POST",
    body: JSON.stringify({ email: "student1@example.com", password: "StudentPass123!" })
  });
  assert.equal(studentAttempt.status, 403);
});

test("Students cannot perform admin internship CRUD or application management", async () => {
  const studentHeaders = { Authorization: "Bearer student-token-1" };

  const postInt = await api("/api/internships", {
    method: "POST",
    headers: studentHeaders,
    body: JSON.stringify({
      title: "Test",
      company: "Test Co",
      domain: "AI/ML",
      location: "Remote",
      mode: "Remote",
      duration: "3 Months",
      skills: ["Python"],
      description: "Valid description with more than ten characters.",
      openings: 1
    })
  });
  assert.equal(postInt.status, 403);

  const getAllApps = await api("/api/applications", { headers: studentHeaders });
  assert.equal(getAllApps.status, 403);

  const patchStatus = await api("/api/applications/1/status", {
    method: "PATCH",
    headers: studentHeaders,
    body: JSON.stringify({ status: "Accepted" })
  });
  assert.equal(patchStatus.status, 403);
});

test("Student can apply, duplicate is prevented (409), My Applications is scoped, and Admin can update status", async () => {
  const s1Headers = { Authorization: "Bearer student-token-1" };
  const s2Headers = { Authorization: "Bearer student-token-2" };
  const adminHeaders = { Authorization: "Bearer admin-token-1" };

  const apply1 = await api("/api/applications", {
    method: "POST",
    headers: s1Headers,
    body: JSON.stringify({
      internship_id: 1,
      applicant_name: "Aarav Patel",
      relevant_skills: "HTML, CSS, JavaScript",
      note: "Excited to contribute!"
    })
  });
  assert.equal(apply1.status, 201);
  assert.equal(apply1.body.data.status, "Pending");
  assert.equal(apply1.body.data.email_sent, false);

  // Duplicate attempt
  const dup = await api("/api/applications", {
    method: "POST",
    headers: s1Headers,
    body: JSON.stringify({
      internship_id: 1,
      applicant_name: "Aarav Patel",
      relevant_skills: "HTML, CSS, JavaScript"
    })
  });
  assert.equal(dup.status, 409);

  // Student 2 sees 0 applications; Student 1 sees 1
  const s1Apps = await api("/api/applications/my", { headers: s1Headers });
  assert.equal(s1Apps.status, 200);
  assert.equal(s1Apps.body.data.length, 1);

  const s2Apps = await api("/api/applications/my", { headers: s2Headers });
  assert.equal(s2Apps.status, 200);
  assert.equal(s2Apps.body.data.length, 0);

  // Admin lists all and updates status
  const adminApps = await api("/api/applications", { headers: adminHeaders });
  assert.equal(adminApps.status, 200);
  assert.equal(adminApps.body.data.length, 1);

  const statusUpdate = await api(`/api/applications/${apply1.body.data.id}/status`, {
    method: "PATCH",
    headers: adminHeaders,
    body: JSON.stringify({ status: "Under Review" })
  });
  assert.equal(statusUpdate.status, 200);
  assert.equal(statusUpdate.body.data.status, "Under Review");
});

test("Admin can create, update, and delete internships", async () => {
  const adminHeaders = { Authorization: "Bearer admin-token-1" };

  const createRes = await api("/api/internships", {
    method: "POST",
    headers: adminHeaders,
    body: JSON.stringify({
      title: "Python Data Intern",
      company: "Metric Forge",
      domain: "Python Development",
      location: "Pune",
      mode: "Hybrid",
      duration: "4 Months",
      skills: ["Python", "SQL"],
      description: "Build clean ETL scripts and query PostgreSQL tables.",
      openings: 2
    })
  });
  assert.equal(createRes.status, 201);
  const newId = createRes.body.data.id;

  const updateRes = await api(`/api/internships/${newId}`, {
    method: "PUT",
    headers: adminHeaders,
    body: JSON.stringify({
      title: "Python Data Intern",
      company: "Metric Forge",
      domain: "Python Development",
      location: "Bengaluru",
      mode: "Remote",
      duration: "4 Months",
      skills: ["Python", "SQL", "FastAPI"],
      description: "Build clean ETL scripts and query PostgreSQL tables.",
      openings: 4
    })
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.data.openings, 4);

  const deleteRes = await api(`/api/internships/${newId}`, {
    method: "DELETE",
    headers: adminHeaders
  });
  assert.equal(deleteRes.status, 200);
});
