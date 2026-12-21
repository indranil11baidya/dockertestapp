const express = require("express");
const app = express();
const path = require("path");
const { MongoClient, ObjectId } = require("mongodb");

const PORT = process.env.PORT || 5050;
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const MONGO_URL = process.env.MONGO_URL;
const client = new MongoClient(MONGO_URL);

app.use(express.json());

//GET all users
app.get("/getUsers", async (req, res) => {
    try {
        await client.connect();
        const data = await client.db("apnacollege-db").collection("users")
            .find({}, { projection: { password: 0 } })
            .toArray();
        res.json(data);
    } catch (error) {
        console.error("Failed to load users", error);
        res.status(500).json({ error: "Failed to load users" });
    }
});

//POST new user
app.post("/addUser", async (req, res) => {
    try {
        await client.connect();
        const result = await client.db("apnacollege-db").collection("users").insertOne(req.body);
        res.status(201).json({ insertedId: result.insertedId });
    } catch (error) {
        console.error("Failed to create user", error);
        res.status(500).json({ error: "Failed to create user" });
    }
});

app.put("/users/:id", async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: "Invalid user ID" });
    }

    const updates = {};
    for (const field of ["email", "username", "password"]) {
        if (typeof req.body[field] === "string" && req.body[field].length > 0) {
            updates[field] = req.body[field];
        }
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ error: "No user details to update" });
    }

    try {
        await client.connect();
        const result = await client.db("apnacollege-db").collection("users").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updates }
        );
        if (result.matchedCount === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json({ updated: true });
    } catch (error) {
        console.error("Failed to update user", error);
        res.status(500).json({ error: "Failed to update user" });
    }
});

app.delete("/users/:id", async (req, res) => {
    if (!ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ error: "Invalid user ID" });
    }

    try {
        await client.connect();
        const result = await client.db("apnacollege-db").collection("users").deleteOne({
            _id: new ObjectId(req.params.id)
        });
        if (result.deletedCount === 0) {
            return res.status(404).json({ error: "User not found" });
        }
        res.json({ deleted: true });
    } catch (error) {
        console.error("Failed to delete user", error);
        res.status(500).json({ error: "Failed to delete user" });
    }
});


app.listen(PORT,'0.0.0.0', () => {
    console.log(`server running on port ${PORT}`);
});