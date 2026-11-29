// Tests for classifyError: each kind of failure must lead to the right action.
import { describe, expect, it } from "vitest";
import { ApiError } from "@google/genai";
import { classifyError } from "./errors";

describe("classifyError", () => {
  it.each([
    // [title, error, expected]
    ["503 high demand", new ApiError({ message: "high demand", status: 503 }), "busy"],
    ["500 server error", new ApiError({ message: "internal", status: 500 }), "busy"],
    ["429 quota used up", new ApiError({ message: "quota", status: 429 }), "rate-limited"],
    ["400 bad request (our bug)", new ApiError({ message: "bad", status: 400 }), "other"],
    ["a dropped connection", new TypeError("fetch failed"), "busy"],
    // The real bug found while testing: our timeout arrived as an AbortError.
    ["our timeout, as AbortError", new DOMException("This operation was aborted", "AbortError"), "busy"],
    ["our timeout, as TimeoutError", new DOMException("The operation timed out", "TimeoutError"), "busy"],
    ["any other error", new Error("something unexpected"), "other"],
  ])("treats %s as %s", (_title, error, expected) => {
    expect(classifyError(error)).toBe(expected);
  });
});
