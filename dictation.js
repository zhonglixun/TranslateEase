// 词汇默写模块相关函数

let isDictationRandomMode = false;
let isDictationChinese = false;

// 初始化默写模块事件
function initializeDictationEvents() {
  // 模式切换按钮
  const modeToggle = document.getElementById("dictation-mode-toggle");
  modeToggle.addEventListener("click", toggleDictationMode);

  // 输入框事件
  const answerInput = document.getElementById("answer-input");
  answerInput.addEventListener("input", handleAnswerInput);
  answerInput.addEventListener("keydown", handleDictationKeyboard);

  // 提交按钮
  const submitBtn = document.getElementById("submit-answer");
  submitBtn.addEventListener("click", submitAnswer);

  // 下一题按钮
  const nextBtn = document.getElementById("next-question");
  nextBtn.addEventListener("click", nextQuestion);

  // 显示答案按钮
  const showAnswerBtn = document.getElementById("show-answer");
  showAnswerBtn.addEventListener("click", showAnswer);

  // 重新开始按钮
  const restartBtn = document.getElementById("restart-dictation");
  restartBtn.addEventListener("click", restartDictation);

  // 规则说明切换按钮
  const rulesToggleBtn = document.getElementById("rules-toggle");
  const rulesContent = document.getElementById("rules-content");

  rulesToggleBtn.addEventListener("click", () => {
    rulesContent.classList.toggle("visible");
  });
}

// 加载默写内容
function loadDictationContent(terms) {
  if (!terms || terms.length === 0) {
    dictationData = [];
    updateDictationDisplay();
    return;
  }

  // 复制数据并重置状态
  dictationData = [...terms];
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
    } else if (nextBtn.style.display !== "none") {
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

// 检查答案
function checkAnswer(userAnswer, correctAnswer) {
  // 简单的字符串比较，可以根据需要增加更复杂的匹配逻辑
  const normalizedUser = userAnswer.toLowerCase().trim();
  const normalizedCorrect = correctAnswer.toLowerCase().trim();

  return normalizedUser === normalizedCorrect;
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
