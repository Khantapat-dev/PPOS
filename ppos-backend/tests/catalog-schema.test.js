import test from "node:test";
import assert from "node:assert/strict";

import { updateProductSchema } from "../src/modules/catalog/catalog.schema.js";

test("product update preserves omitted fields", () => {
  const result = updateProductSchema.parse({
    name: "New name",
  });

  assert.deepEqual(result, {
    name: "New name",
  });
});

test("product status update only contains isActive", () => {
  const result = updateProductSchema.parse({
    isActive: false,
  });

  assert.deepEqual(result, {
    isActive: false,
  });
});

test("reject empty product update", () => {
  const result = updateProductSchema.safeParse({});

  assert.equal(result.success, false);
});
