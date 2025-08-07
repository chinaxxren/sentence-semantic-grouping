import { test, describe } from "node:test";
import assert from "node:assert";
import { stem } from "../../lib/utils/stemmer.js";

describe("Porter Stemmer", () => {
  test("should stem basic words correctly", () => {
    assert.strictEqual(stem("running"), "run");
    assert.strictEqual(stem("cats"), "cat");
    assert.strictEqual(stem("dogs"), "dog");
    assert.strictEqual(stem("flies"), "fli");
  });

  test("should handle -ed endings", () => {
    assert.strictEqual(stem("played"), "play");
    assert.strictEqual(stem("tried"), "tri");
    assert.strictEqual(stem("agreed"), "agree");
  });

  test("should handle -ing endings", () => {
    assert.strictEqual(stem("playing"), "play");
    assert.strictEqual(stem("trying"), "try");
    assert.strictEqual(stem("flying"), "fly");
  });

  test("should handle -ies endings", () => {
    assert.strictEqual(stem("flies"), "fli");
    assert.strictEqual(stem("tries"), "tri");
    assert.strictEqual(stem("cries"), "cri");
  });

  test("should handle -sses endings", () => {
    assert.strictEqual(stem("classes"), "class");
    assert.strictEqual(stem("glasses"), "glass");
    assert.strictEqual(stem("masses"), "mass");
  });

  test("should not stem short words", () => {
    assert.strictEqual(stem("is"), "is");
    assert.strictEqual(stem("at"), "at");
    assert.strictEqual(stem("be"), "be");
  });

  test("should handle words that do not need stemming", () => {
    assert.strictEqual(stem("cat"), "cat");
    assert.strictEqual(stem("dog"), "dog");
    assert.strictEqual(stem("house"), "house");
  });

  test("should handle empty string", () => {
    assert.strictEqual(stem(""), "");
  });

  test("should handle single character", () => {
    assert.strictEqual(stem("a"), "a");
  });
});
