import { $n } from "./_base";
import { gob } from "./_gob";

const strElevatorId = "cnb-issue-elevator";
const strHideEventsClass = "cnb-issue-hide-events";
const regIssuePath = /\/-\/issues\/\d+\/?$/;

function fnGetComments($main: Element): Element[] {
  const $timeline = $main.querySelector(".issue-pull");
  return $timeline
    ? [...$timeline.children].filter($el => $el.matches(".issue-pull-activity.comment"))
    : [];
}

function fnUpdateEventsVisibility($main: Element, $elevator: Element): void {
  $main.classList.toggle(strHideEventsClass, gob.bolHideIssueEvents);
  const $toggle = $elevator.querySelector<HTMLButtonElement>("[data-target='toggle']");
  if ($toggle) {
    const strTitle = gob.bolHideIssueEvents ? "显示操作记录" : "隐藏操作记录";
    $toggle.title = strTitle;
    $toggle.setAttribute("aria-label", strTitle);
    $toggle.setAttribute("aria-pressed", String(gob.bolHideIssueEvents));
  }
}

function fnCreateElevator($main: Element): HTMLElement {
  const $wrap = document.createElement("div");
  $wrap.id = strElevatorId;

  const $panel = document.createElement("div");
  $panel.className = "flex flex-col gap-1";
  $panel.setAttribute("role", "group");
  $panel.setAttribute("aria-label", "Issue 楼层跳转");

  for (const [strTarget, strText, strTitle] of [
    ["first", "↑", "跳转至一楼"],
    ["toggle", "≡", "隐藏操作记录"],
    ["last", "↓", "跳转至最后一条回复"],
  ] as const) {
    const $btn = document.createElement("button");
    $btn.type = "button";
    $btn.className = "t-button t-button--theme-primary t-button--variant-base";
    $btn.dataset.target = strTarget;
    $btn.textContent = strText;
    $btn.title = strTitle;
    $btn.addEventListener("click", () => {
      if (strTarget === "toggle") {
        gob.bolHideIssueEvents = !gob.bolHideIssueEvents;
        gob.save();
        fnUpdateEventsVisibility($main, $wrap);
        return;
      }
      if (!regIssuePath.test(window.location.pathname)) {
        return;
      }
      const arrComments = fnGetComments($main);
      if (strTarget === "last" && arrComments.length < 2) {
        return;
      }
      const $target = strTarget === "first" ? arrComments[0] : arrComments[arrComments.length - 1];
      $target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $panel.append($btn);
  }
  $wrap.append($panel);
  return $wrap;
}

function fnEnsureElevator(): void {
  let $elevator = $n<HTMLElement>(`#${strElevatorId}`);
  const $timeline = regIssuePath.test(window.location.pathname) ? $n(".issue-pull") : null;
  const $main = $timeline?.parentElement;
  if (!$main?.classList.contains("flex-[3_1_0%]")) {
    $elevator?.remove();
    return;
  }
  if ($elevator && $elevator.parentElement !== $main) {
    $elevator.remove();
    $elevator = null;
  }
  if (!$elevator) {
    $elevator = fnCreateElevator($main);
    $main.prepend($elevator);
  }
  fnUpdateEventsVisibility($main, $elevator);
  const $last = $elevator.querySelector<HTMLButtonElement>("[data-target='last']");
  if ($last) {
    $last.disabled = fnGetComments($main).length < 2;
  }
}

fnEnsureElevator();
gob.fnElChange(fnEnsureElevator);
window.addEventListener("resize", fnEnsureElevator);
