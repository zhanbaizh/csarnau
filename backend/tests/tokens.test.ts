import { describe, expect, it } from "vitest";
import { QrTokenPayload, signQrToken, verifyToken } from "../src/utils/tokens";

describe("qr token", () => {
  it("round-trips the customer and program id", () => {
    const token = signQrToken("customer-1", "program-1");
    const payload = verifyToken<QrTokenPayload>(token);

    expect(payload.sub).toBe("customer-1");
    expect(payload.programId).toBe("program-1");
    expect(payload.type).toBe("qr");
  });
});
