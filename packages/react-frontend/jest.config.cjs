module.exports = {
  testEnvironment: "jsdom",
  testMatch: ["<rootDir>/jest/**/*.test.cjs"],
  transform: { "^.+\\.tsx?$": "<rootDir>/jest/transform.cjs" },
  moduleNameMapper: {
    "\\.css$": "<rootDir>/jest/styleMock.cjs"
  }
};
