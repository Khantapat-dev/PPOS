const CUSTOMER_DISPLAY_PATH = "/customer-display";

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://ppos-henna.vercel.app",
];

const getCustomerDisplayUrl = async (tab) => {
  if (!tab?.url || tab.id == null) return null;

  try {
    const url = new URL(tab.url);

    if (!ALLOWED_ORIGINS.includes(url.origin)) {
      return null;
    }

    const [injection] = await chrome.scripting.executeScript({
      target: {
        tabId: tab.id,
      },

      func: () => {
        return (
          document
            .querySelector("[data-ppos-display-id]")
            ?.getAttribute("data-ppos-display-id") ?? null
        );
      },
    });

    const displayId = injection?.result;

    if (
      typeof displayId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        displayId,
      )
    ) {
      return null;
    }

    const displayUrl = new URL(CUSTOMER_DISPLAY_PATH, url.origin);

    displayUrl.searchParams.set("displayId", displayId);

    displayUrl.searchParams.set("sourceTabId", String(tab.id));

    return displayUrl.href;
  } catch (error) {
    console.warn("Unable to get display ID:", error);

    return null;
  }
};

const findCustomerDisplayTab = async (displayUrl) => {
  const tabs = await chrome.tabs.query({});
  const target = new URL(displayUrl);

  return tabs.find((tab) => {
    if (!tab.url) return false;

    try {
      const url = new URL(tab.url);

      return (
        url.origin === target.origin &&
        url.pathname === target.pathname &&
        url.searchParams.get("sourceTabId") ===
          target.searchParams.get("sourceTabId")
      );
    } catch {
      return false;
    }
  });
};

const focusCustomerDisplay = async (tab) => {
  await chrome.windows.update(tab.windowId, {
    focused: true,
  });

  await chrome.tabs.update(tab.id, {
    active: true,
  });
};

const getSecondaryDisplay = async (windowId) => {
  try {
    const displays = await chrome.system.display.getInfo();

    const enabledDisplays = displays.filter((display) => display.isEnabled);

    if (enabledDisplays.length < 2) {
      return null;
    }

    const cashierWindow = await chrome.windows.get(windowId);

    const centerX = cashierWindow.left + cashierWindow.width / 2;

    const centerY = cashierWindow.top + cashierWindow.height / 2;

    const cashierDisplay = enabledDisplays.find(
      ({ bounds }) =>
        centerX >= bounds.left &&
        centerX < bounds.left + bounds.width &&
        centerY >= bounds.top &&
        centerY < bounds.top + bounds.height,
    );

    const currentDisplay =
      cashierDisplay ??
      enabledDisplays.find((display) => display.isPrimary) ??
      enabledDisplays[0];

    return (
      enabledDisplays.find((display) => display.id !== currentDisplay.id) ??
      null
    );
  } catch (error) {
    console.warn("Unable to detect secondary display:", error);

    return null;
  }
};

const openFullscreenDisplay = async (displayUrl, display) => {
  const { left, top, width, height } = display.bounds;

  const displayWindow = await chrome.windows.create({
    url: displayUrl,
    type: "popup",
    left,
    top,
    width,
    height,
    focused: true,
    state: "normal",
  });

  try {
    await chrome.windows.update(displayWindow.id, {
      state: "fullscreen",
    });
  } catch (error) {
    console.warn("Unable to enter fullscreen:", error);
  }

  return displayWindow;
};

const openCustomerDisplay = async (tab) => {
  const displayUrl = await getCustomerDisplayUrl(tab);

  if (!displayUrl) {
    console.warn("Please open PPOS before using this extension.");

    return;
  }

  // Find existing customer display
  const existingTab = await findCustomerDisplayTab(displayUrl);

  if (existingTab) {
    if (existingTab.url !== displayUrl) {
      await chrome.tabs.update(existingTab.id, {
        url: displayUrl,
      });
    }

    await focusCustomerDisplay(existingTab);

    return;
  }

  // Detect another monitor
  const secondaryDisplay = await getSecondaryDisplay(tab.windowId);

  // Multiple monitors
  if (secondaryDisplay) {
    await openFullscreenDisplay(displayUrl, secondaryDisplay);

    return;
  }

  // Single monitor fallback
  await chrome.tabs.create({
    url: displayUrl,
    windowId: tab.windowId,
    active: true,
  });
};

let isOpening = false;

chrome.action.onClicked.addListener(async (tab) => {
  if (isOpening) return;

  isOpening = true;

  try {
    await openCustomerDisplay(tab);
  } catch (error) {
    console.error("Failed to open customer display:", error);
  } finally {
    isOpening = false;
  }
});
