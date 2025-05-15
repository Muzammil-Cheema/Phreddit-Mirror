const request = require("supertest");

describe("Express server", () => {
  it("should be listening on port 8000 (GET /)", async () => {
    await request("http://localhost:8000")
      .get("/")
      .expect(200)
      .expect("Content-Type", /text\/html|text\/plain/);
  });
});