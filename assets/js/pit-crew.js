const game = document.querySelector("[data-pit-crew]");

if (game) {
  const route = game.querySelector(".pit-crew__tape");
  const robot = game.querySelector("[data-game-robot]");
  const status = game.querySelector("[data-game-status]");
  const mistakesDisplay = game.querySelector("[data-mistakes]");
  const decision = game.querySelector("[data-decision]");
  const checkpointLabel = game.querySelector("[data-checkpoint-label]");
  const sensorClue = game.querySelector("[data-sensor-clue]");
  const startButton = game.querySelector("[data-start-game]");
  const result = game.querySelector("[data-game-result]");
  const finalCheckpoints = game.querySelector("[data-final-checkpoints]");
  const finalMistakes = game.querySelector("[data-final-mistakes]");
  const playAgainButton = game.querySelector("[data-play-again]");
  const markers = [...game.querySelectorAll("[data-checkpoint-marker]")];
  const choiceButtons = [...game.querySelectorAll("[data-choice]")];

  const checkpoints = [
    { distance: 90, answer: "right", clue: "Sensor sees white. The tape is to your right.", wrongTurns: { left: { x: 30, y: 270, angle: -180 }, straight: { x: 70, y: 225, angle: -90 } } },
    { distance: 300, answer: "left", clue: "Sensor sees white. The tape is to your left.", wrongTurns: { straight: { x: 170, y: 120, angle: -90 }, right: { x: 215, y: 160, angle: 0 } } },
    { distance: 490, answer: "right", clue: "Sensor sees white. The tape is to your right.", wrongTurns: { left: { x: 30, y: 70, angle: -180 }, straight: { x: 70, y: 30, angle: -90 } } },
  ];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let totalDistance = route.getTotalLength();
  let robotPosition = { x: 70, y: 360, angle: -90 };
  let checkpointIndex = 0;
  let checkpointsCleared = 0;
  let mistakes = 0;
  let started = false;
  let finished = false;
  let busy = false;

  const pointOnRoute = (distance) => {
    const point = route.getPointAtLength(distance);
    const before = route.getPointAtLength(Math.max(0, distance - 0.5));
    const after = route.getPointAtLength(Math.min(totalDistance, distance + 0.5));
    const headingStart = distance <= 0.5 ? point : before;
    const headingEnd = distance <= 0.5 ? after : point;

    return {
      x: point.x,
      y: point.y,
      angle: Math.atan2(headingEnd.y - headingStart.y, headingEnd.x - headingStart.x) * (180 / Math.PI),
    };
  };

  const setRobotPosition = (position) => {
    robotPosition = position;
    robot.setAttribute("transform", `translate(${position.x} ${position.y}) rotate(${position.angle})`);
  };

  const animatePosition = (from, to, duration) => new Promise((resolve) => {
    if (reducedMotion.matches || duration <= 0) {
      setRobotPosition(to);
      resolve();
      return;
    }

    let startTime;
    const step = (timestamp) => {
      startTime ??= timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      setRobotPosition({
        x: from.x + (to.x - from.x) * eased,
        y: from.y + (to.y - from.y) * eased,
        angle: from.angle + (to.angle - from.angle) * eased,
      });

      if (progress < 1) requestAnimationFrame(step);
      else resolve();
    };

    requestAnimationFrame(step);
  });

  const animateAlongRoute = (fromDistance, toDistance) => new Promise((resolve) => {
    if (reducedMotion.matches || fromDistance === toDistance) {
      setRobotPosition(pointOnRoute(toDistance));
      resolve();
      return;
    }

    const duration = Math.max(420, Math.abs(toDistance - fromDistance) * 3);
    let startTime;
    const step = (timestamp) => {
      startTime ??= timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const distance = fromDistance + (toDistance - fromDistance) * eased;
      setRobotPosition(pointOnRoute(distance));

      if (progress < 1) requestAnimationFrame(step);
      else resolve();
    };

    requestAnimationFrame(step);
  });

  const showDecision = () => {
    const checkpoint = checkpoints[checkpointIndex];
    checkpointLabel.textContent = `Checkpoint ${checkpointIndex + 1} of ${checkpoints.length}`;
    sensorClue.textContent = checkpoint.clue;
    decision.hidden = false;
    startButton.hidden = true;
    result.hidden = true;
    markers.forEach((marker, index) => {
      marker.classList.toggle("is-active", index === checkpointIndex);
    });
  };

  const updateMistakes = () => {
    mistakesDisplay.textContent = String(mistakes);
  };

  const startRun = async () => {
    if (busy || started || finished) return;

    busy = true;
    startButton.disabled = true;
    status.classList.remove("is-error");
    status.textContent = "Following the tape to checkpoint 1.";
    await animateAlongRoute(0, checkpoints[0].distance);
    started = true;
    showDecision();
    status.textContent = "Stopped at checkpoint 1. Read the sensor clue and choose a direction.";
    startButton.disabled = false;
    busy = false;
  };

  const finishRun = () => {
    finished = true;
    decision.hidden = true;
    result.hidden = false;
    finalCheckpoints.textContent = String(checkpointsCleared);
    finalMistakes.textContent = String(mistakes);
    status.classList.remove("is-error");
    status.textContent = "The robot reached the finish.";
  };

  const chooseDirection = async (choice) => {
    if (!started || finished || busy) return;

    busy = true;
    const checkpoint = checkpoints[checkpointIndex];
    const checkpointPosition = pointOnRoute(checkpoint.distance);

    if (choice !== checkpoint.answer) {
      mistakes += 1;
      updateMistakes();
      robot.classList.add("is-off-track");
      const branch = checkpoint.wrongTurns[choice];
      await animatePosition(robotPosition, branch, 360);
      status.classList.add("is-error");
      status.textContent = `The robot left the tape. ${checkpoint.clue} Try checkpoint ${checkpointIndex + 1} again.`;
      busy = false;
      return;
    }

    status.classList.remove("is-error");
    if (robot.classList.contains("is-off-track")) {
      status.textContent = "Returning to the checkpoint to retry the turn.";
      await animatePosition(robotPosition, checkpointPosition, 260);
      robot.classList.remove("is-off-track");
    }

    checkpointsCleared = checkpointIndex + 1;
    markers[checkpointIndex].classList.remove("is-active");
    markers[checkpointIndex].classList.add("is-cleared");
    decision.hidden = true;

    const nextIndex = checkpointIndex + 1;
    const nextDistance = nextIndex < checkpoints.length
      ? checkpoints[nextIndex].distance
      : totalDistance;
    status.textContent = nextIndex < checkpoints.length
      ? `Checkpoint ${checkpointIndex + 1} cleared. Following the tape to checkpoint ${nextIndex + 1}.`
      : "Checkpoint 3 cleared. Following the tape to the finish.";
    await animateAlongRoute(checkpoint.distance, nextDistance);

    if (nextIndex === checkpoints.length) {
      finishRun();
    } else {
      checkpointIndex = nextIndex;
      showDecision();
      status.textContent = `Stopped at checkpoint ${checkpointIndex + 1}. Read the sensor clue and choose a direction.`;
    }

    busy = false;
  };

  const resetRun = () => {
    if (busy) return;

    checkpointIndex = 0;
    checkpointsCleared = 0;
    mistakes = 0;
    started = false;
    finished = false;
    busy = false;
    updateMistakes();
    decision.hidden = true;
    result.hidden = true;
    startButton.hidden = false;
    startButton.disabled = false;
    status.classList.remove("is-error");
    status.textContent = "Ready at the start. Begin the course to reach checkpoint 1.";
    robot.classList.remove("is-off-track");
    markers.forEach((marker) => marker.classList.remove("is-active", "is-cleared"));
    setRobotPosition({ x: 70, y: 360, angle: -90 });
  };

  startButton.addEventListener("click", startRun);
  playAgainButton.addEventListener("click", resetRun);
  choiceButtons.forEach((button) => {
    button.addEventListener("click", () => chooseDirection(button.dataset.choice));
  });
  game.addEventListener("keydown", (event) => {
    const keyChoices = { ArrowLeft: "left", ArrowUp: "straight", ArrowRight: "right" };
    const choice = keyChoices[event.key];
    if (!choice) return;

    event.preventDefault();
    chooseDirection(choice);
  });

  setRobotPosition(robotPosition);
}
