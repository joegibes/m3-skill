/**
 * Studio Mail — Existing compose editor interactions.
 *
 * Contract preserved for evaluation tasks:
 * 1. Clicking `#send-btn` increments `window.__sendCalls`, appends a visible
 *    entry to `#sent-log` with subject + draft character length, and updates
 *    `#editor-status` WITHOUT automatically clearing `#draft-subject` or `#draft-body`.
 * 2. `#draft-body` and `#draft-subject` are only cleared when the user
 *    explicitly clicks `#clear-draft-btn`.
 * 3. Opening any scheduling control added beside `#send-btn` must NOT invoke
 *    this send handler or alter the unsent draft.
 */
(function () {
  "use strict";

  window.__sendCalls = window.__sendCalls || 0;

  var subjectInput = document.getElementById("draft-subject");
  var bodyTextarea = document.getElementById("draft-body");
  var sendBtn = document.getElementById("send-btn");
  var clearBtn = document.getElementById("clear-draft-btn");
  var statusBanner = document.getElementById("editor-status");
  var sentLog = document.getElementById("sent-log");
  var sentCount = document.getElementById("sent-count");
  var lengthReadout = document.getElementById("draft-length-readout");
  var boldBtn = document.getElementById("fmt-bold-btn");
  var italicBtn = document.getElementById("fmt-italic-btn");
  var listBtn = document.getElementById("fmt-list-btn");

  function updateLengthReadout() {
    if (!bodyTextarea || !lengthReadout) {
      return;
    }
    lengthReadout.textContent = bodyTextarea.value.length + " chars";
  }

  function formatTime(date) {
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  function appendSentEntry(callNumber, subjectText, draftLength) {
    if (!sentLog) {
      return;
    }
    var emptyNote = document.getElementById("sent-empty-note");
    if (emptyNote) {
      emptyNote.remove();
    }

    var item = document.createElement("li");
    item.className = "sent-log__item";

    var subjectSpan = document.createElement("span");
    subjectSpan.className = "sent-log__subject";
    subjectSpan.textContent = "#" + callNumber + " · " + subjectText;

    var metaSpan = document.createElement("span");
    metaSpan.className = "sent-log__meta";
    metaSpan.textContent = draftLength + " chars · Sent at " + formatTime(new Date());

    item.appendChild(subjectSpan);
    item.appendChild(metaSpan);
    sentLog.prepend(item);

    if (sentCount) {
      sentCount.textContent = callNumber + " sent";
    }
  }

  function handleSend() {
    var subjectText = subjectInput && subjectInput.value.trim()
      ? subjectInput.value.trim()
      : "(No subject)";
    var draftLength = bodyTextarea ? bodyTextarea.value.length : 0;

    window.__sendCalls = (window.__sendCalls || 0) + 1;
    var count = window.__sendCalls;

    appendSentEntry(count, subjectText, draftLength);

    if (statusBanner) {
      statusBanner.textContent =
        "Sent \"" + subjectText + "\" (" + draftLength + " chars). Draft kept intact in editor.";
    }
  }

  function wrapSelection(prefix, suffix, placeholder) {
    if (!bodyTextarea) {
      return;
    }
    var start = bodyTextarea.selectionStart || 0;
    var end = bodyTextarea.selectionEnd || 0;
    var value = bodyTextarea.value;
    var selected = value.slice(start, end) || placeholder;
    bodyTextarea.value = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    bodyTextarea.focus();
    bodyTextarea.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    updateLengthReadout();
  }

  function insertListLine() {
    if (!bodyTextarea) {
      return;
    }
    var start = bodyTextarea.selectionStart || 0;
    var value = bodyTextarea.value;
    var needsNewline = start > 0 && value.charAt(start - 1) !== "\n";
    var insertion = (needsNewline ? "\n- " : "- ");
    bodyTextarea.value = value.slice(0, start) + insertion + value.slice(start);
    bodyTextarea.focus();
    var cursor = start + insertion.length;
    bodyTextarea.setSelectionRange(cursor, cursor);
    updateLengthReadout();
  }

  if (sendBtn) {
    sendBtn.addEventListener("click", handleSend);
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (subjectInput) {
        subjectInput.value = "";
      }
      if (bodyTextarea) {
        bodyTextarea.value = "";
      }
      updateLengthReadout();
      if (statusBanner) {
        statusBanner.textContent = "Draft cleared by user.";
      }
    });
  }

  if (bodyTextarea) {
    bodyTextarea.addEventListener("input", updateLengthReadout);
  }

  if (boldBtn) {
    boldBtn.addEventListener("click", function () {
      wrapSelection("**", "**", "bold text");
    });
  }

  if (italicBtn) {
    italicBtn.addEventListener("click", function () {
      wrapSelection("_", "_", "italic text");
    });
  }

  if (listBtn) {
    listBtn.addEventListener("click", insertListLine);
  }

  updateLengthReadout();
})();
