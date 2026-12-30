import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "@/lib/oauth-return-path";

describe("oauthReturnPath", () => {
  it("keeps the consent page address with its query", () => {
    expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc")).toBe(
      "/.lovable/oauth/consent?authorization_id=abc",
    );
  });

  it("rejects addresses that leave the app", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/a\nb", "", null, undefined]) {
      expect(oauthReturnPath(bad)).toBe("/");
    }
  });
});
