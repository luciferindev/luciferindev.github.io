// shell.js: a tiny fake shell for de0xium. All output goes through textContent,
// so nothing a visitor types is ever parsed as HTML.
(function () {
  "use strict";

  var root = document.getElementById("shell");
  if (!root) return;

  var out = root.querySelector(".sh-out");
  var form = root.querySelector("form");
  var input = root.querySelector("input");
  var history = [];
  var hpos = 0;
  var cwd = "~";
  var started = Date.now();

  // "directories" are page sections; "files" are things you can cat
  var dirs = {
    social: "#social", about: "#about", "der-32": "#der32", osint: "#osint",
    research: "#research", writing: "#writing", systems: "#systems", hardware: "#hardware"
  };

  var files = {
    "README": [
      "de0xium :: security tools, systems tinkering, homelab.",
      "try: ls, cd <dir>, cat <file>, neofetch, help"
    ],
    "der-32.txt": [
      "DER/32 (\"Derivative 32\"): a BSD Unix for amd64, derived from NetBSD 10.",
      "no GNU userland · BSD init + rc.d · upkg package manager in C",
      "mascot: Genesis, a tortoise in a bowler hat",
      "→ https://github.com/luciferindev/der-32"
    ],
    "contact.txt": [
      "github   luciferindev",
      "email    loai443@protonmail.com",
      "discord  loai",
      "mc ign   de0xium"
    ],
    "anatomy-of-conviction.txt": [
      "an ongoing piece on freedom, jazz, individuality and nature.",
      "open it with: open anatomy-of-conviction.txt"
    ]
  };

  var links = {
    "anatomy-of-conviction.txt": "posts/anatomy-of-conviction.html",
    "der-32.txt": "https://github.com/luciferindev/der-32",
    "github": "https://github.com/luciferindev"
  };

  function print(text, cls) {
    String(text).split("\n").forEach(function (line) {
      var div = document.createElement("div");
      if (cls) div.className = cls;
      div.textContent = line;
      out.appendChild(div);
    });
  }

  function echoPrompt(cmd) {
    var div = document.createElement("div");
    var host = document.createElement("span");
    host.className = "host";
    host.textContent = "de0xium";
    var path = document.createElement("span");
    path.className = "path";
    path.textContent = cwd;
    div.appendChild(host);
    div.appendChild(document.createTextNode(" :: "));
    div.appendChild(path);
    div.appendChild(document.createTextNode(" » " + cmd));
    div.className = "sh-echo";
    out.appendChild(div);
  }

  function jump(hash) {
    var el = document.querySelector(hash);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function uptime() {
    var s = Math.floor((Date.now() - started) / 1000);
    return Math.floor(s / 60) + "m " + (s % 60) + "s";
  }

  var commands = {
    help: function () {
      print([
        "commands:",
        "  ls                list directories and files",
        "  cd <dir>          jump to a section (cd ~ goes to the top)",
        "  cat <file>        print a file",
        "  open <file>       open a file or link",
        "  neofetch          system info",
        "  whoami, uname, date, uptime, echo, history, clear",
        "tab completes, ↑/↓ walks history"
      ].join("\n"));
    },
    ls: function () {
      print(Object.keys(dirs).map(function (d) { return d + "/"; }).join("  "), "sh-dir");
      print(Object.keys(files).join("  "));
    },
    cd: function (args) {
      var d = (args[0] || "~").replace(/\/$/, "");
      if (d === "~" || d === "/" || d === "..") {
        cwd = "~";
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (!dirs[d]) return print("cd: The directory '" + d + "' does not exist", "sh-err");
      cwd = "~/" + d;
      jump(dirs[d]);
    },
    cat: function (args) {
      if (!args[0]) return print("cat: missing file operand", "sh-err");
      if (dirs[args[0].replace(/\/$/, "")]) return print("cat: " + args[0] + ": Is a directory", "sh-err");
      var f = files[args[0]];
      if (!f) return print("cat: " + args[0] + ": No such file or directory", "sh-err");
      print(f.join("\n"));
    },
    open: function (args) {
      var target = links[args[0]];
      if (!target) return print("open: nothing to open for '" + (args[0] || "") + "'", "sh-err");
      print("opening " + target + " ...");
      if (/^https?:/.test(target)) window.open(target, "_blank", "noopener");
      else window.location.href = target;
    },
    neofetch: function () {
      print([
        "de0xium@Mage69",
        "--------------",
        "OS:      Arch Linux x86_64",
        "Host:    mage (homelab)",
        "WM:      Niri",
        "GPU:     NVIDIA Quadro 400",
        "Memory:  20GB DDR4",
        "Uptime:  " + uptime() + " (on this page)",
        "Laptop:  ThinkPad T440s · Alpine Linux · sxwm"
      ].join("\n"));
    },
    whoami: function () { print("de0xium"); },
    uname: function (args) {
      print(args[0] === "-a" ? "DER32 mage 0.1 GENESIS amd64 (just kidding, this is a web page)" : "DER32");
    },
    date: function () { print(new Date().toString()); },
    uptime: function () { print("up " + uptime() + ", 1 user"); },
    echo: function (args) { print(args.join(" ")); },
    history: function () {
      history.forEach(function (h, i) { print(String(i + 1).padStart(4) + "  " + h); });
    },
    clear: function () { out.textContent = ""; },
    pwd: function () { print(cwd === "~" ? "/home/de0xium" : "/home/de0xium/" + cwd.slice(2)); },
    sudo: function (args) {
      if (args.join(" ").indexOf("rm -rf") === 0) return commands.rm(args.slice(1));
      print("de0xium is not in the sudoers file. This incident will be reported.", "sh-err");
    },
    doas: function () { print("doas: Operation not permitted", "sh-err"); },
    rm: function (args) {
      if (args.join(" ").replace(/\s+/g, " ") === "-rf /" || args.join(" ") === "-rf /*") {
        print("nice try. the snow stays.", "sh-err");
      } else {
        print("rm: read-only file system", "sh-err");
      }
    },
    vim: function () { print("this is a GNU-free zone. use ee.", "sh-err"); },
    nano: function () { print("nano is GNU. we don't do that here. use ee.", "sh-err"); },
    ee: function () { print("ee: the easy editor would open here, if this were a real shell"); },
    emacs: function () { print("emacs: a great operating system, lacking only a decent editor"); },
    exit: function () { print("there is no escape. (try cd ~)"); },
    pacman: function () { print("error: you cannot perform this operation unless you are root.", "sh-err"); },
    upkg: function (args) {
      if (args[0] === "sync") print("upkg: verifying der32-core, der32-extra, der32-community ... ok");
      else print("usage: upkg sync | search | install | remove   (only sync works here)");
    }
  };
  commands.fetch = commands.neofetch;
  commands.l = commands.ls;
  commands.dir = commands.ls;

  function run(line) {
    var trimmed = line.trim();
    echoPrompt(trimmed);
    if (!trimmed) return;
    history.push(trimmed);
    hpos = history.length;
    var parts = trimmed.split(/\s+/);
    var name = parts.shift();
    var fn = commands[name];
    if (fn) fn(parts);
    else print("fish: Unknown command: " + name, "sh-err");
  }

  function complete() {
    var val = input.value;
    var parts = val.split(/\s+/);
    var word = parts[parts.length - 1];
    var pool = parts.length === 1
      ? Object.keys(commands)
      : parts[0] === "cd" ? Object.keys(dirs) : Object.keys(files).concat(Object.keys(dirs));
    var hits = pool.filter(function (c) { return c.indexOf(word) === 0; });
    if (hits.length === 1) {
      parts[parts.length - 1] = hits[0];
      input.value = parts.join(" ") + (parts.length === 1 ? " " : "");
    } else if (hits.length > 1) {
      echoPrompt(val);
      print(hits.join("  "));
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    run(input.value);
    input.value = "";
    out.scrollTop = out.scrollHeight;
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      if (hpos > 0) input.value = history[--hpos];
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (hpos < history.length - 1) input.value = history[++hpos];
      else { hpos = history.length; input.value = ""; }
      e.preventDefault();
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      commands.clear();
    }
  });

  // clicking anywhere in the terminal focuses the input
  root.addEventListener("click", function () { input.focus(); });

  print("type 'help' to see what this shell can do.", "sh-dim");
  root.hidden = false;
})();
