const { act, createElement } = require("react");
const { createRoot } = require("react-dom/client");
const { AuthContext } = require("../src/auth/AuthContext");
const { SignInPage } = require("../src/pages/SignInPage");

let container;
let root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
});

function fill(input, value) {
  // Use the native setter so React sees this as a browser input event.
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value"
  ).set;
  act(() => {
    setter.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

test("sign-in waits for input, shows a rejected login, and allows guest viewing", async () => {
  const signIn = jest
    .fn()
    .mockRejectedValue(
      new Error("Email or password is incorrect.")
    );
  const continueAsViewer = jest.fn();
  act(() => {
    root.render(
      createElement(
        AuthContext.Provider,
        { value: { signIn, continueAsViewer } },
        createElement(SignInPage, {
          onCreateAccount: jest.fn(),
          onForgotPassword: jest.fn(),
          onNeedsVerification: jest.fn()
        })
      )
    );
  });

  const email = container.querySelector("#email");
  const password = container.querySelector("#password");
  const submit = container.querySelector(
    'button[type="submit"]'
  );
  expect(submit.disabled).toBe(true);
  fill(email, "editor@example.test");
  expect(submit.disabled).toBe(true);
  fill(password, "sample-password");
  expect(submit.disabled).toBe(false);

  act(() =>
    container
      .querySelector('[aria-label="Show password"]')
      .click()
  );
  expect(password.type).toBe("text");
  act(() =>
    container
      .querySelector('[aria-label="Hide password"]')
      .click()
  );
  expect(password.type).toBe("password");

  await act(async () => submit.click());
  expect(signIn).toHaveBeenCalledWith(
    "editor@example.test",
    "sample-password"
  );
  expect(
    container.querySelector('[role="alert"]').textContent
  ).toMatch(/email or password is incorrect/i);
  expect(password.value).toBe("");
  expect(submit.disabled).toBe(true);

  act(() =>
    container.querySelector(".signin-secondary").click()
  );
  expect(continueAsViewer).toHaveBeenCalledTimes(1);
});
