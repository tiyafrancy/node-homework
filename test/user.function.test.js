require("dotenv").config();
const request = require("supertest");
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
const prisma = require("../db/prisma");
let agent;
let saveRes;
let csrfToken;
const { app, server } = require("../app");

beforeAll(async () => {
  // clear database
  await prisma.task.deleteMany(); // delete all tasks
  await prisma.user.deleteMany(); // delete all users
  agent = request.agent(app);
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  await prisma.$disconnect();
});

describe("register a user and test flow", () => {
  it("46. it creates the user entry", async () => {
    const newUser = {
      name: "John Deere",
      email: "jdeere@example.com",
      password: "Pa$$word20",
    };
    // before adding recaptcha
    saveRes = await agent.post("/api/users/register").send(newUser);
    // after adding Recaptcha
    // saveRes = await agent.post("/api/users/register").set("X-Recaptcha-Test", process.env.RECAPTCHA_BYPASS).send(newUser);
    expect(saveRes.status).toBe(201);
    csrfToken = saveRes.body.csrfToken;
  });

  it("47. Registration returns an object with the expected name", async () => {
    expect(saveRes.body.user.name).toBe("John Deere");
  });

  it("48. Test that the returned object includes a csrfToken", async () => {
    expect(saveRes.body.csrfToken).toBeDefined();
  });

  it("49. You can logon as the newly registered user", async () => {
    const loginData = {
      email: "jdeere@example.com",
      password: "Pa$$word20",
    };
    saveRes = await agent.post("/api/users/logon").send(loginData);
    expect(saveRes.status).toBe(200);
    // Update csrfToken if login generates a new one
    if (saveRes.body.csrfToken) {
      csrfToken = saveRes.body.csrfToken;
    }
  });

  it("50. Verify that you are logged in: /api/tasks should not return a 401", async () => {
    saveRes = await agent.get("/api/tasks");
    expect(saveRes.status).not.toBe(401);
  });

  it("51. Verify that you can log out", async () => {
    saveRes = await agent
      .post("/api/users/logoff")
      .set("x-csrf-token", csrfToken);
    expect(saveRes.status).toBe(200);
  });

  it("52. Make sure that you are really logged out: /api/tasks should now return a 401", async () => {
    saveRes = await agent.get("/api/tasks");
    expect(saveRes.status).toBe(401);
  });
});