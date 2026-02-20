# MongoDB Atlas setup for San Viceroy

Use these steps to connect the app to **MongoDB Atlas** (cloud database).

---

## 1. Create a MongoDB Atlas account

- Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
- Sign up or log in.
- Create a **free (M0)** cluster if you don’t have one (choose a region close to you).

---

## 2. Create a database user

- In the Atlas UI: **Database Access** → **Add New Database User**.
- Choose **Password** authentication.
- Set a **username** and **password** (save the password; you’ll use it in the connection string).
- Set role: **Atlas Admin** (or **Read and write to any database**).
- Click **Add User**.

---

## 3. Allow network access

- Go to **Network Access** → **Add IP Address**.
- For development: click **Allow Access from Anywhere** (adds `0.0.0.0/0`).
- For production, restrict to your server’s IP(s).
- Confirm with **Add Entry**.

---

## 4. Get the connection string

- Go to **Database** → **Connect** on your cluster.
- Choose **Connect your application**.
- Copy the connection string. It looks like:

  ```text
  mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
  ```

- Replace `<username>` with your database user name.
- Replace `<password>` with your database user password (if the password has special characters like `@`, `#`, `:`, encode them: [URL encoding](https://www.w3schools.com/tags/ref_urlencode.asp)).
- Add the database name before the `?`: use `sanviceroy` so the host part ends with:

  ```text
  .mongodb.net/sanviceroy?retryWrites=true&w=majority
  ```

  Example (with fake user/password):

  ```text
  mongodb+srv://myuser:mypass123@cluster0.abc12.mongodb.net/sanviceroy?retryWrites=true&w=majority
  ```

---

## 5. Set environment variables in the project

- In the project root (same folder as `package.json`), create a file named **`.env`** (copy from `.env.example` if you prefer).
- Add:

  ```env
  MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/sanviceroy?retryWrites=true&w=majority
  ```

  Use your real username, password, and cluster host from step 4.

- Optional but recommended for production:

  ```env
  JWT_SECRET=your-long-random-secret-key
  ```

---

## 6. Run the app

- Install dependencies (if you haven’t): `npm install`
- Start the API: `npm run server`
- Start the frontend: `npm run dev`

If the server logs something like `San Viceroy API at http://localhost:4000`, the app is connected to Atlas. Collections (e.g. `users`, `missions`) will be created automatically when you register or create missions.

---

## Troubleshooting

| Issue | What to do |
|--------|------------|
| **Authentication failed** | Check username/password in `MONGODB_URI`; ensure no extra spaces; URL-encode special characters in the password. |
| **IP not allowed** | In Atlas **Network Access**, add your current IP or use “Allow from anywhere” for testing. |
| **Connection timeout** | Confirm the cluster is running in Atlas; check firewall/VPN; try from another network. |
