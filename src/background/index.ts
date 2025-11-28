chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "create-sticky-note",
    title: "Notiz hier erstellen",
    contexts: ["page", "selection", "image", "link"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "create-sticky-note" && tab?.id) {
    // Wir senden einfach nur das Signal. 
    // Die Position hat das Content Script via 'contextmenu' Listener gespeichert.
    chrome.tabs.sendMessage(tab.id, {
      action: "CREATE_NOTE"
    });
  }
});

