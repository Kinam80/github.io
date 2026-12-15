/* HANCUM hub — 05. Play.hancum 게임 자동 연동 -------------------------------
   play.hancum.com/games.js 의 GAMES 레지스트리를 읽어서
   대문의 "Play.hancum 웹게임" 카드에 게임 수 배지와 게임 이름 목록을 채웁니다.

   - 포털에서 게임을 하나 추가하면(게임 폴더 + GAMES 배열 항목) 대문의
     "8종 플레이 가능 → 9종 플레이 가능"과 이름 목록이 다음 방문에 자동으로 바뀝니다.
   - 게임 파일을 실행하지 않고(eval 없음) GAMES 배열의 객체에서
     id·status·title 문자열만 읽습니다.
   - 읽기에 실패하면(오프라인·차단·형식 변경) index.html에 적어 둔 정적 8종 표기를
     그대로 두고 아무것도 지우지 않습니다.
   - 의존성 없음. index.html 에서 defer 로 한 번만 불립니다.
--------------------------------------------------------------------------- */
(function () {
  "use strict";

  var SOURCE = "https://play.hancum.com/games.js";
  var WAIT_MS = 6000;
  var SEP = " · ";

  var card = document.querySelector("[data-play-card]");
  if (!card || typeof window.fetch !== "function") return;

  var countEl = card.querySelector("[data-play-count]");
  var namesEl = card.querySelector("[data-play-names]");

  /* 문자열 안의 \' \" \\ \uXXXX 같은 이스케이프를 실제 글자로 되돌립니다. */
  function unescapeText(value) {
    return String(value)
      .replace(/\\(u[0-9a-fA-F]{4}|.)/g, function (all, code) {
        if (code.charAt(0) === "u" && code.length === 5) {
          return String.fromCharCode(parseInt(code.slice(1), 16));
        }
        if (code === "n") return " ";
        if (code === "t") return " ";
        return code;
      })
      .replace(/\s+/g, " ")
      .trim();
  }

  /* GAMES 배열 안의 게임 객체 본문만 잘라 냅니다.
     따옴표·주석·중괄호 깊이를 세므로 preview·progress 같은 중첩 객체나
     grid 문자열 안의 글자에 속아 넘어가지 않습니다. */
  function gameObjects(text) {
    var items = [];
    var from = 0;
    var nameAt = text.search(/\bGAMES\b/);
    var arrayAt;

    if (nameAt >= 0) {
      arrayAt = text.indexOf("[", nameAt);
      if (arrayAt >= 0) from = arrayAt + 1;
    }

    var depth = 0;
    var start = -1;
    var quote = "";
    var escaped = false;
    var i;
    var ch;
    var until;

    for (i = from; i < text.length; i += 1) {
      ch = text.charAt(i);

      if (quote) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === quote) quote = "";
        continue;
      }

      if (ch === "/" && text.charAt(i + 1) === "/") {
        until = text.indexOf("\n", i + 2);
        if (until < 0) break;
        i = until;
        continue;
      }

      if (ch === "/" && text.charAt(i + 1) === "*") {
        until = text.indexOf("*/", i + 2);
        if (until < 0) break;
        i = until + 1;
        continue;
      }

      if (ch === "'" || ch === '"' || ch === "`") {
        quote = ch;
        continue;
      }

      if (ch === "{") {
        depth += 1;
        if (depth === 1) start = i;
        continue;
      }

      if (ch === "}") {
        if (depth === 1 && start >= 0) items.push(text.slice(start, i + 1));
        depth -= 1;
        if (depth < 0) depth = 0;
        continue;
      }
    }

    return items;
  }

  var ID_RE = /(?:^|[\s,{])['"]?id['"]?\s*:\s*['"]([^'"]*)['"]/;
  var TITLE_RE = /(?:^|[\s,{])['"]?title['"]?\s*:\s*['"]((?:\\.|[^'"\\])*)['"]/;
  var STATUS_RE = /(?:^|[\s,{])['"]?status['"]?\s*:\s*['"]([^'"]*)['"]/;

  /* 게임 객체마다 id·status·title 을 읽습니다. (실행하지 않음) */
  function parseGames(text) {
    var games = [];
    if (!text) return games;

    var objects = gameObjects(text);
    var seen = {};
    var i;

    for (i = 0; i < objects.length; i += 1) {
      var body = objects[i];
      var idMatch = body.match(ID_RE);
      var titleMatch = body.match(TITLE_RE);
      if (!idMatch || !titleMatch) continue;

      var id = unescapeText(idMatch[1]);
      var title = unescapeText(titleMatch[1]);
      if (!id || !title || seen[id]) continue;
      seen[id] = true;

      var statusMatch = body.match(STATUS_RE);
      games.push({
        id: id,
        title: title,
        stage: statusMatch && /^soon$/i.test(statusMatch[1]) ? "soon" : "live"
      });
    }

    return games;
  }

  function render(games) {
    var live = [];
    var soon = 0;
    var i;

    for (i = 0; i < games.length; i += 1) {
      if (games[i].stage === "soon") soon += 1;
      else live.push(games[i]);
    }

    /* 읽은 내용이 비었거나 이상하면 정적 표기를 그대로 둡니다. */
    if (!live.length) return;

    var countText = live.length + "종 플레이 가능";
    if (soon) countText += " (준비 중 " + soon + "종)";
    if (countEl && countEl.textContent.replace(/\s+/g, " ").trim() !== countText) {
      countEl.textContent = countText;
    }

    if (namesEl) {
      namesEl.textContent = "";
      for (i = 0; i < live.length; i += 1) {
        if (i) namesEl.appendChild(document.createTextNode(SEP));
        if (i === live.length - 1) {
          /* 배열 마지막 항목 = 가장 최근에 들어온 게임 */
          var newest = document.createElement("b");
          newest.className = "sc-game-new";
          newest.textContent = live[i].title;
          namesEl.appendChild(newest);
        } else {
          namesEl.appendChild(document.createTextNode(live[i].title));
        }
      }
    }

    card.setAttribute("data-play-live", String(live.length));
    if (soon) card.setAttribute("data-play-soon", String(soon));
  }

  function load() {
    var controller = null;
    var timer = null;
    var options = { cache: "no-store", credentials: "omit", mode: "cors" };

    /* 예전 브라우저에는 AbortController 가 없어도 그대로 진행합니다. */
    if (typeof window.AbortController === "function") {
      controller = new window.AbortController();
      options.signal = controller.signal;
      timer = window.setTimeout(function () {
        try {
          controller.abort();
        } catch (e) {
          /* 이미 끝났으면 무시 */
        }
      }, WAIT_MS);
    }

    window
      .fetch(SOURCE, options)
      .then(function (response) {
        if (!response || !response.ok) throw new Error("HTTP " + (response && response.status));
        return response.text();
      })
      .then(function (text) {
        if (timer) window.clearTimeout(timer);
        render(parseGames(text));
      })
      .catch(function () {
        if (timer) window.clearTimeout(timer);
        /* 조용히 실패: 정적 8종 표기가 그대로 보입니다. */
      });
  }

  load();
})();
