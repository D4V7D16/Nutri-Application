import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ageOn, assertBirthDateIsValid, plausibleAge } from "./profile.ts";
import { profileSchema } from "./schemas.ts";

const TODAY = "2026-12-08";

describe("age", () => {
  it("counts whole years and waits for the birthday", () => {
    assert.equal(ageOn("2000-12-08", TODAY), 26);
    assert.equal(ageOn("2000-12-09", TODAY), 25);
  });

  it("turns a 29 February birthday over on 1 March in common years", () => {
    assert.equal(ageOn("2008-02-29", "2027-02-28"), 18);
    assert.equal(ageOn("2008-02-29", "2027-03-01"), 19);
  });

  it("treats a saved birth date as plausible only when it is past and at most 120 years ago", () => {
    assert.equal(plausibleAge("1990-12-09", TODAY), 35);
    assert.equal(plausibleAge("1906-12-08", TODAY), 120);
    assert.equal(plausibleAge("1905-12-08", TODAY), null);
    assert.equal(plausibleAge(TODAY, TODAY), null);
    assert.equal(plausibleAge("2027-01-01", TODAY), null);
  });
});

describe("birth date rules", () => {
  it("rejects today and future dates", () => {
    for (const date of [TODAY, "2027-01-01"]) {
      assert.throws(() => assertBirthDateIsValid(date, TODAY), {
        status: 400,
        code: "VALIDATION_ERROR",
        message: "La fecha de nacimiento debe ser anterior a hoy",
      });
    }
  });

  it("accepts ages from 13 to 120", () => {
    assert.doesNotThrow(() => assertBirthDateIsValid("2013-12-08", TODAY));
    assert.throws(() => assertBirthDateIsValid("2013-12-09", TODAY), {
      message: "Debes tener al menos 13 años para usar la plataforma",
    });
    assert.doesNotThrow(() => assertBirthDateIsValid("1905-12-09", TODAY));
    assert.throws(() => assertBirthDateIsValid("1905-12-08", TODAY), { message: "Ingresa una fecha de nacimiento válida" });
  });

  it("points the error at the birth date field", () => {
    assert.throws(() => assertBirthDateIsValid("2027-01-01", TODAY), (error: { details?: { field: string }[] }) => {
      assert.equal(error.details?.[0]?.field, "birthDate");
      return true;
    });
  });
});

describe("profile schema", () => {
  it("accepts a complete profile", () => {
    assert.deepEqual(profileSchema.parse({ name: " Ana ", birthDate: "1995-04-30", sex: "female" }), {
      name: "Ana",
      birthDate: "1995-04-30",
      sex: "female",
    });
  });

  it("rejects impossible dates, other formats and unknown sexes", () => {
    const valid = { name: "Ana", birthDate: "1995-04-30", sex: "female" };
    for (const invalid of [{ birthDate: "1995-02-30" }, { birthDate: "30/04/1995" }, { birthDate: null }, { sex: "other" }, { sex: null }]) {
      assert.equal(profileSchema.safeParse({ ...valid, ...invalid }).success, false, JSON.stringify(invalid));
    }
  });
});
