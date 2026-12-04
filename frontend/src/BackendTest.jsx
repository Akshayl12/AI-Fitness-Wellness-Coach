
import { useState } from "react";
import { getCurrentUser } from "./api";

export default function BackendTest() {
  const [status, setStatus] = useState("Not tested");
  const [details, setDetails] = useState("");

  async function testBackend() {
    setStatus("Testing...");
    setDetails("");

    try {
      const user = await getCurrentUser();
      setStatus("Connected successfully!");
      setDetails(`Logged in as ${user.name || user.email || "user"}`);
    } catch (error) {
      setStatus("Connection test failed");
      setDetails(error.message);
    }
  }

  return (
    <div style={{ padding: 20, color: "white" }}>
      <h2>Backend Connection Test</h2>
      <button onClick={testBackend}>Test Login Connection</button>
      <p>{status}</p>
      <p>{details}</p>
    </div>
  );
}
