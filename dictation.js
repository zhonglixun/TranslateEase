// 词汇默写模块相关函数

let isDictationRandomMode = false;
let isDictationChinese = false;

// 音频对象
const successAudio = new Audio("audio/success.wav");
const errorAudio = new Audio("audio/error.mp3");

// 预加载音频
successAudio.load();
errorAudio.load();
errorAudio.volume = 1.0;
errorAudio.playbackRate = 1.5; // 设置播放速度为1.5倍，可以根据需要调整

// 初始化默写模块事件
function initializeDictationEvents() {
  // 模式切换按钮
  const modeToggle = document.getElementById("dictation-mode-toggle");
  modeToggle.addEventListener("click", toggleDictationMode);

  // 输入框事件
  const answerInput = document.getElementById("answer-input");
  answerInput.addEventListener("input", handleAnswerInput);

  // 提交按钮
  const submitBtn = document.getElementById("submit-answer");
  submitBtn.addEventListener("click", submitAnswer);
  submitBtn.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "Enter (提交)");
  });
  submitBtn.addEventListener("mouseleave", hideTooltip);

  // 下一题按钮
  const nextBtn = document.getElementById("next-question");
  nextBtn.addEventListener("click", nextQuestion);
  nextBtn.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "Enter (下一题)");
  });
  nextBtn.addEventListener("mouseleave", hideTooltip);

  // 显示答案按钮
  const showAnswerBtn = document.getElementById("show-answer");
  showAnswerBtn.addEventListener("click", showAnswer);
  showAnswerBtn.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "(无)");
  });
  showAnswerBtn.addEventListener("mouseleave", hideTooltip);

  // 重新开始按钮
  const restartBtn = document.getElementById("restart-dictation");
  restartBtn.addEventListener("click", restartDictation);

  // 规则说明切换按钮
  const rulesToggleBtn = document.getElementById("rules-toggle");
  const rulesContent = document.getElementById("rules-content");
  const toggleIcon = rulesToggleBtn.querySelector(".toggle-icon");

  rulesToggleBtn.addEventListener("click", () => {
    rulesContent.classList.toggle("visible");
    if (rulesContent.classList.contains("visible")) {
      toggleIcon.classList.remove("fa-chevron-left");
      toggleIcon.classList.add("fa-chevron-down");
    } else {
      toggleIcon.classList.remove("fa-chevron-down");
      toggleIcon.classList.add("fa-chevron-left");
    }
  });

  // 将键盘事件监听器添加到 document 对象
  document.addEventListener("keydown", handleDictationKeyboard);
}

// 加载默写内容
function loadDictationContent(terms) {
  if (!terms || terms.length === 0) {
    dictationData = [];
    updateDictationDisplay();
    return;
  }

  // 过滤掉已记住的词汇
  const filteredTerms = terms.filter(
    (term) => !isWordRemembered(term.chinese, term.english)
  );

  if (filteredTerms.length === 0) {
    dictationData = [];
    updateDictationDisplay();
    return;
  }

  // 复制数据并重置状态
  dictationData = [...filteredTerms];
  currentQuestionIndex = 0;
  dictationResults = [];

  // 根据模式处理数据
  if (isDictationRandomMode) {
    shuffleArray(dictationData);
  }

  // 重置UI状态
  resetDictationUI();
  updateDictationDisplay();
  enableDictationControls();
}

// 切换默写模式
function toggleDictationMode() {
  isDictationRandomMode = !isDictationRandomMode;
  updateDictationModeIndicator();

  // 重新加载当前内容
  if (dictationData.length > 0) {
    if (isDictationRandomMode) {
      shuffleArray(dictationData);
    } else {
      // 恢复原始顺序
      loadSubsectionContent();
      return;
    }
    currentQuestionIndex = 0;
    dictationResults = [];
    resetDictationUI();
    updateDictationDisplay();
  }
}

// 更新默写模式指示器
function updateDictationModeIndicator() {
  const modeIndicator = document.getElementById("dictation-mode-indicator");
  const modeToggle = document.getElementById("dictation-mode-toggle");

  if (isDictationRandomMode) {
    modeIndicator.innerHTML = '<i class="fas fa-random"></i> 随机模式';
    modeToggle.innerHTML =
      '<i class="fas fa-sort-numeric-down"></i> 切换顺序模式';
  } else {
    modeIndicator.innerHTML =
      '<i class="fas fa-sort-numeric-down"></i> 顺序模式';
    modeToggle.innerHTML = '<i class="fas fa-random"></i> 切换随机模式';
  }
}

// 处理答案输入
function handleAnswerInput(e) {
  const input = e.target;
  const submitBtn = document.getElementById("submit-answer");

  // 启用/禁用提交按钮
  submitBtn.disabled = input.value.trim() === "";

  // 清除之前的反馈样式
  input.classList.remove("correct", "incorrect");
}

// 处理键盘事件
function handleDictationKeyboard(e) {
  if (e.key === "Enter") {
    e.preventDefault();
    const submitBtn = document.getElementById("submit-answer");
    const nextBtn = document.getElementById("next-question");

    if (!submitBtn.disabled && submitBtn.style.display !== "none") {
      submitAnswer();
    } else if (!nextBtn.disabled && nextBtn.style.display !== "none") {
      nextQuestion();
    }
  }
}

// 提交答案
function submitAnswer() {
  if (dictationData.length === 0) return;

  const answerInput = document.getElementById("answer-input");
  const userAnswer = answerInput.value.trim();
  const currentTerm = dictationData[currentQuestionIndex];
  const correctAnswer = isDictationChinese
    ? currentTerm.chinese
    : currentTerm.english;

  // 检查答案
  const isCorrect = checkAnswer(userAnswer, correctAnswer);

  // 记录结果
  dictationResults.push({
    question: isDictationChinese ? currentTerm.english : currentTerm.chinese,
    userAnswer: userAnswer,
    correctAnswer: correctAnswer,
    isCorrect: isCorrect,
  });

  // 显示反馈
  showAnswerFeedback(isCorrect, correctAnswer);

  // 播放音效
  if (isCorrect) {
    playSound(successAudio);
  } else {
    playSound(errorAudio);
  }

  // 更新UI状态
  document.getElementById("submit-answer").style.display = "none";
  document.getElementById("next-question").style.display = "inline-block";
  document.getElementById("show-answer").style.display = "none";

  // 禁用输入框
  answerInput.disabled = true;
}

// 显示答案
function showAnswer() {
  if (dictationData.length === 0) return;

  const currentTerm = dictationData[currentQuestionIndex];
  const correctAnswer = isDictationChinese
    ? currentTerm.chinese
    : currentTerm.english;

  // 记录为跳过
  dictationResults.push({
    question: isDictationChinese ? currentTerm.english : currentTerm.chinese,
    userAnswer: "(跳过)",
    correctAnswer: correctAnswer,
    isCorrect: false,
  });

  // 显示答案
  showAnswerFeedback(false, correctAnswer, true);

  // 播放音效
  playSound(errorAudio);

  // 更新UI状态
  document.getElementById("submit-answer").style.display = "none";
  document.getElementById("next-question").style.display = "inline-block";
  document.getElementById("show-answer").style.display = "none";

  // 禁用输入框
  document.getElementById("answer-input").disabled = true;
}

// 下一题
function nextQuestion() {
  if (currentQuestionIndex < dictationData.length - 1) {
    currentQuestionIndex++;
    resetDictationUI();
    updateDictationDisplay();
  } else {
    // 完成所有题目，显示结果
    showDictationResults();
  }
}

// 重新开始默写
function restartDictation() {
  currentQuestionIndex = 0;
  dictationResults = [];

  if (isDictationRandomMode) {
    shuffleArray(dictationData);
  }

  resetDictationUI();
  updateDictationDisplay();
  enableDictationControls();
}

// 更新默写显示
function updateDictationDisplay() {
  const questionText = document.getElementById("question-text");
  const progressIndicator = document.getElementById("dictation-progress");

  if (dictationData.length === 0) {
    questionText.textContent = "选择一个章节开始默写练习";
    progressIndicator.textContent = "0 / 0";
    return;
  }

  const currentTerm = dictationData[currentQuestionIndex];
  const questionContent = isDictationChinese
    ? currentTerm.english
    : currentTerm.chinese;
  const targetLanguage = isDictationChinese ? "中文" : "English";

  questionText.innerHTML = `
        <div class="question-prompt">请翻译为${targetLanguage}：</div>
        <div class="question-content">${questionContent}</div>
    `;

  // 更新进度
  progressIndicator.textContent = `${currentQuestionIndex + 1} / ${
    dictationData.length
  }`;
}

// 重置默写UI
function resetDictationUI() {
  const answerInput = document.getElementById("answer-input");
  const submitBtn = document.getElementById("submit-answer");
  const nextBtn = document.getElementById("next-question");
  const showAnswerBtn = document.getElementById("show-answer");
  const feedbackDiv = document.getElementById("answer-feedback");

  // 重置输入框
  answerInput.value = "";
  answerInput.disabled = false;
  answerInput.classList.remove("correct", "incorrect");

  // 重置按钮状态
  submitBtn.disabled = true;
  submitBtn.style.display = "inline-block";
  nextBtn.style.display = "none";
  showAnswerBtn.style.display = "inline-block";

  // 清除反馈
  feedbackDiv.innerHTML = "";
  feedbackDiv.className = "answer-feedback";

  // 聚焦输入框
  setTimeout(() => answerInput.focus(), 100);
}

// 显示答案反馈
function showAnswerFeedback(isCorrect, correctAnswer, skipped = false) {
  const feedbackElement = document.getElementById("answer-feedback");
  const answerInput = document.getElementById("answer-input");

  feedbackElement.style.display = "block";

  if (skipped) {
    feedbackElement.innerHTML = `<i class="fas fa-times-circle"></i> 跳过！正确答案是：${correctAnswer}`;
    feedbackElement.className = "feedback-message incorrect"; // 添加 incorrect 类
  } else if (isCorrect) {
    feedbackElement.innerHTML =
      '<i class="fas fa-check-circle"></i> 回答正确！';
    feedbackElement.className = "feedback-message correct"; // 添加 correct 类
  } else {
    feedbackElement.innerHTML = `<i class="fas fa-times-circle"></i> 回答错误！正确答案是：${correctAnswer}`;
    feedbackElement.className = "feedback-message incorrect"; // 添加 incorrect 类
  }

  // 清除输入框内容
  answerInput.value = "";
}

// 播放音效辅助函数
function playSound(audio) {
  audio.currentTime = 0; // 重置播放时间，确保可以重复播放
  audio.play().catch((e) => console.error("播放音频失败:", e));
}

// 检查答案
// 检查答案
function checkAnswer(userAnswer, correctAnswer) {
  const normalizedUser = normalizeString(userAnswer);
  const originalNormalizedCorrectAnswer = normalizeString(correctAnswer);

  // 1. Direct match with the full normalized original answer
  if (matchSingleOption(normalizedUser, originalNormalizedCorrectAnswer)) {
    return true;
  }

  // 2. Handle "/" logic
  if (correctAnswer.includes(" / ")) {
    const rawParts = correctAnswer.split(" / ").map((p) => p.trim()); // Use raw parts for suffix logic
    if (rawParts.length > 1) {
      const generatedOptions = [];
      const lastRawPart = rawParts[rawParts.length - 1];

      // Corrected commonSuffix logic:
      // Find the first space in the lastRawPart to identify the start of the common suffix.
      // This handles cases like "collapse in XX (year)" where common suffix is " in XX (year)".
      const firstSpaceInLastRawPart = lastRawPart.indexOf(" ");
      let commonSuffix = "";
      if (firstSpaceInLastRawPart !== -1) {
        commonSuffix = lastRawPart.substring(firstSpaceInLastRawPart); // Includes the leading space
      }

      for (let i = 0; i < rawParts.length; i++) {
        const currentRawPart = rawParts[i];
        if (i === rawParts.length - 1) {
          // The last part itself is an option. Normalize it.
          generatedOptions.push(normalizeString(currentRawPart));
        } else {
          // For other parts, append the commonSuffix. Normalize the result.
          // e.g., rawParts[0] ("end") + commonSuffix (" in XX (year)") -> normalizeString("end in XX (year)") -> "end in XX"
          generatedOptions.push(normalizeString(currentRawPart + commonSuffix));
        }
      }

      const uniqueGeneratedOptions = [...new Set(generatedOptions)];
      for (const opt of uniqueGeneratedOptions) {
        if (matchSingleOption(normalizedUser, opt)) {
          return true;
        }
      }
    }
  }

  // 3. Handle ";" logic for multiple choice answers
  if (correctAnswer.includes(";")) {
    const multiPartOptions = correctAnswer
      .split(";")
      .map((p) => normalizeString(p.trim()));
    const normalizedUserParts = normalizedUser
      .split(";")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    // Check if user's input is a valid sequence of the correct options
    if (normalizedUserParts.length > 0) {
      // Iterate through all possible start positions in multiPartOptions
      for (
        let i = 0;
        i <= multiPartOptions.length - normalizedUserParts.length;
        i++
      ) {
        let segmentMatch = true;
        // Check if the user parts match the segment of correct options starting at i
        for (let j = 0; j < normalizedUserParts.length; j++) {
          if (normalizedUserParts[j] !== multiPartOptions[i + j]) {
            segmentMatch = false;
            break;
          }
        }
        if (segmentMatch) return true;
      }
    }
  }

  return false;
}

// 标准化字符串：处理空格和可选括号内容
function normalizeString(str) {
  return str
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*\([^)]*\)/g, "");
}

// 匹配单个选项（处理标准化和XX逻辑）
function matchSingleOption(normalizedUser, option) {
  const normalizedOption = normalizeString(option);

  // 如果选项包含"XX"，使用正则匹配
  if (normalizedOption.toLowerCase().includes("xx")) {
    return matchWithRules(normalizedUser, normalizedOption);
  } else {
    // 否则，进行严格相等匹配
    return normalizedUser === normalizedOption;
  }
}

// 辅助函数：根据规则匹配用户输入和单个正确选项 (仅处理包含XX的情况)
function matchWithRules(user, correct) {
  // 4. 处理“XX”逻辑：特殊处理包含XX的情况
  if (correct.toLowerCase().includes("xx")) {
    // 将正确答案按XX分割，并构建正则表达式
    const parts = correct.split(/xx/i);
    let regexString = "^";
    for (let i = 0; i < parts.length; i++) {
      // 转义特殊字符，保持大小写
      regexString += parts[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (i < parts.length - 1) {
        // XX可以匹配 'XX' (不区分大小写) 或 任何数字
        regexString += "(?:xx|\\d+)";
      }
    }
    regexString += "$";
    const xxRegex = new RegExp(regexString, "i"); // XX匹配不区分大小写
    return xxRegex.test(user);
  }

  // 不包含XX的情况不在此函数处理，由 checkAnswer 直接进行严格相等匹配
  return false; // 理论上这行代码不会被执行，因为调用前已判断是否包含XX
}

// 显示默写结果
function showDictationResults() {
  const correctCount = dictationResults.filter(
    (result) => result.isCorrect
  ).length;
  const totalCount = dictationResults.length;
  const accuracy =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const questionText = document.getElementById("question-text");
  const feedbackDiv = document.getElementById("answer-feedback");

  questionText.innerHTML = `
        <div class="results-summary">
            <h3>默写完成！</h3>
            <div class="score">正确率：${accuracy}%</div>
            <div class="details">答对 ${correctCount} 题，共 ${totalCount} 题</div>
        </div>
    `;

  // 显示详细结果
  let resultsHTML = '<div class="detailed-results">';
  dictationResults.forEach((result, index) => {
    const statusIcon = result.isCorrect
      ? '<i class="fas fa-check-circle text-success"></i>'
      : '<i class="fas fa-times-circle text-danger"></i>';

    resultsHTML += `
            <div class="result-item ${
              result.isCorrect ? "correct" : "incorrect"
            }">
                <div class="result-header">
                    ${statusIcon}
                    <span class="question-num">第 ${index + 1} 题</span>
                </div>
                <div class="result-content">
                    <div><strong>题目：</strong>${result.question}</div>
                    <div><strong>你的答案：</strong>${result.userAnswer}</div>
                    ${
                      !result.isCorrect
                        ? `<div><strong>正确答案：</strong>${result.correctAnswer}</div>`
                        : ""
                    }
                </div>
            </div>
        `;
  });
  resultsHTML += "</div>";

  feedbackDiv.innerHTML = resultsHTML;
  feedbackDiv.className = "answer-feedback results";

  // 隐藏控制按钮，显示重新开始按钮
  document.getElementById("submit-answer").style.display = "none";
  document.getElementById("next-question").style.display = "none";
  document.getElementById("show-answer").style.display = "none";
  document.getElementById("restart-dictation").style.display = "inline-block";

  // 禁用输入框
  document.getElementById("answer-input").disabled = true;
}

// 禁用默写控制
function disableDictationControls() {
  document.getElementById("answer-input").disabled = true;
  document.getElementById("submit-answer").disabled = true;
  document.getElementById("next-question").disabled = true;
  document.getElementById("show-answer").disabled = true;
}

// 启用默写控制
function enableDictationControls() {
  document.getElementById("answer-input").disabled = false;
  document.getElementById("restart-dictation").style.display = "none";
}
