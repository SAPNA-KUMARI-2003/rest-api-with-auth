# TaskFlow — Setup Instructions

Follow these steps to run the project locally.

---

## --> 1. Clone the repository

```bash
git clone https://github.com/SAPNA-KUMARI-2003/rest-api-with-auth.git
```

Go inside the project folder:

```bash
cd rest-api-with-auth
```

---

## --> 2. Install dependencies

```bash
npm install
```

---->if it is rising error...

run this

```
npm install --legacy-peer-deps
```
---


## --> 3. Create environment file

Create a file named **.env.local** in the project root:

```
MONGODB_URI=your_mongodb_connection_string
```

(Replace `your_mongodb_connection_string` with your actual MongoDB URI.)

---

## --> 4. Start the development server

```bash
npm run dev
```

The project will be available at:

```
http://localhost:3000
```

---

## --> 5. Build for production (optional)

```bash
npm run build
npm run start
```

---

That’s it — the project is now installed and running.
