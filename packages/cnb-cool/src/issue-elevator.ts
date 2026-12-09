import { $n } from "./_base";
import { gob } from "./_gob";

const strElevatorId = "cnb-issue-elevator";
const regIssuePath = /\/-\/issues\/\d+\/?$/;

function fnGetComments($main: Element): Element[] {
  const $timeline = $main.querySelector(".issue-pull");
  return $timeline
    ? [...$timeline.children].filter($el => $el.matches(".issue-pull-activity.comment"))
    : [];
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
    ["last", "↓", "跳转至最后一条回复"],
  ]) {
    const $btn = document.createElement("button");
    $btn.type = "button";
    $btn.className = "t-button t-button--theme-primary t-button--variant-base";
    $btn.dataset.target = strTarget;
    $btn.textContent = strText;
    $btn.title = strTitle;
    $btn.addEventListener("click", () => {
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
  const $last = $elevator.querySelector<HTMLButtonElement>("[data-target='last']");
  if ($last) {
    $last.disabled = fnGetComments($main).length < 2;
  }
}

fnEnsureElevator();
gob.fnElChange(fnEnsureElevator);
window.addEventListener("resize", fnEnsureElevator);
