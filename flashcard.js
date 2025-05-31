// 闪卡记忆模块相关函数

// 初始化闪卡模块事件
function initializeFlashcardEvents() {
  // 模式切换按钮
  const modeToggle = document.getElementById("mode-toggle");
  modeToggle.addEventListener("click", toggleFlashcardMode);

  // 闪卡点击翻转
  const flashcard = document.getElementById("flashcard");
  flashcard.addEventListener("click", flipCard);
  flashcard.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "空格键 (翻转)");
  });
  flashcard.addEventListener("mouseleave", hideTooltip);

  // 导航按钮
  const prevBtn = document.getElementById("prev-card");
  const nextBtn = document.getElementById("next-card");
  prevBtn.addEventListener("click", () => navigateCard(-1));
  prevBtn.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "左箭头 / A (上一张)");
  });
  prevBtn.addEventListener("mouseleave", hideTooltip);

  nextBtn.addEventListener("click", () => navigateCard(1));
  nextBtn.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "右箭头 / D (下一张)");
  });
  nextBtn.addEventListener("mouseleave", hideTooltip);

  // 掌握程度按钮
  const knowBtn = document.getElementById("know-btn");
  const unknownBtn = document.getElementById("unknown-btn");
  knowBtn.addEventListener("click", () => markCardKnowledge(true));
  knowBtn.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "1 (认识)");
  });
  knowBtn.addEventListener("mouseleave", hideTooltip);

  unknownBtn.addEventListener("click", () => markCardKnowledge(false));
  unknownBtn.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "2 (不认识)");
  });
  unknownBtn.addEventListener("mouseleave", hideTooltip);

  // 键盘快捷键
  document.addEventListener("keydown", handleFlashcardKeyboard);
}

// 加载闪卡内容
function loadFlashcardContent(terms) {
  if (!terms || terms.length === 0) {
    flashcardData = [];
    updateFlashcardDisplay();
    return;
  }

  // 过滤掉已记住的词汇
  flashcardData = terms.filter(
    (term) => !isWordRemembered(term.chinese, term.english)
  );

  if (flashcardData.length === 0) {
    // 所有词汇都已记住
    document.getElementById("card-chinese").textContent = "恭喜！";
    document.getElementById("card-english").textContent =
      "该章节所有词汇都已掌握！";
    document.getElementById("progress-indicator").textContent = "已完成";
    disableFlashcardControls();
    return;
  }

  // 重置状态
  currentCardIndex = 0;
  cardFlipped = false;
  sessionKnowledge.clear();

  // 根据模式排序
  if (isRandomMode) {
    shuffleArray(flashcardData);
  }

  updateFlashcardDisplay();
  enableFlashcardControls();
}

// 切换闪卡模式
function toggleFlashcardMode() {
  isRandomMode = !isRandomMode;
  updateModeIndicator();

  // 重新加载当前内容
  if (flashcardData.length > 0) {
    if (isRandomMode) {
      shuffleArray(flashcardData);
    } else {
      // 恢复原始顺序 - 重新从原始数据加载
      loadSubsectionContent();
      return;
    }
    currentCardIndex = 0;
    cardFlipped = false;
    updateFlashcardDisplay();
  }
}

// 更新模式指示器
function updateModeIndicator() {
  const modeIndicator = document.getElementById("mode-indicator");
  const modeToggle = document.getElementById("mode-toggle");

  if (isRandomMode) {
    modeIndicator.innerHTML = '<i class="fas fa-random"></i> 随机模式';
    modeToggle.innerHTML =
      '<i class="fas fa-sort-numeric-down"></i> 切换顺序模式';
  } else {
    modeIndicator.innerHTML =
      '<i class="fas fa-sort-numeric-down"></i> 顺序模式';
    modeToggle.innerHTML = '<i class="fas fa-random"></i> 切换随机模式';
  }
}

// 翻转卡片
function flipCard() {
  if (flashcardData.length === 0) return;

  const flashcard = document.getElementById("flashcard");
  cardFlipped = !cardFlipped;

  if (cardFlipped) {
    flashcard.classList.add("flipped");
  } else {
    flashcard.classList.remove("flipped");
  }
}

// 导航卡片
function navigateCard(direction) {
  if (flashcardData.length === 0) return;

  const newIndex = currentCardIndex + direction;

  if (newIndex >= 0 && newIndex < flashcardData.length) {
    currentCardIndex = newIndex;
    cardFlipped = false;
    updateFlashcardDisplay();
  }
}

// 标记卡片掌握情况
function markCardKnowledge(isKnown) {
  if (flashcardData.length === 0) return;

  const currentTerm = flashcardData[currentCardIndex];
  const key = `${currentTerm.chinese}|${currentTerm.english}`;

  sessionKnowledge.set(key, isKnown);

  // 自动前进到下一张卡片
  if (currentCardIndex < flashcardData.length - 1) {
    navigateCard(1);
  } else {
    // 已经是最后一张卡片，显示完成信息
    showSessionSummary();
  }
}

// 更新闪卡显示
function updateFlashcardDisplay() {
  const flashcard = document.getElementById("flashcard");
  const cardChinese = document.getElementById("card-chinese");
  const cardEnglish = document.getElementById("card-english");
  const progressIndicator = document.getElementById("progress-indicator");
  const prevBtn = document.getElementById("prev-card");
  const nextBtn = document.getElementById("next-card");

  if (flashcardData.length === 0) {
    cardChinese.textContent = "选择一个章节开始学习";
    cardEnglish.textContent = "Select a chapter to start learning";
    progressIndicator.textContent = "0 / 0";
    prevBtn.disabled = true;
    nextBtn.disabled = true;
    return;
  }

  const currentTerm = flashcardData[currentCardIndex];
  cardChinese.textContent = currentTerm.chinese;
  cardEnglish.textContent = currentTerm.english;

  // 重置翻转状态
  flashcard.classList.remove("flipped");

  // 更新进度
  progressIndicator.textContent = `${currentCardIndex + 1} / ${
    flashcardData.length
  }`;

  // 更新按钮状态
  prevBtn.disabled = currentCardIndex === 0;
  nextBtn.disabled = currentCardIndex === flashcardData.length - 1;
}

// 处理键盘快捷键
function handleFlashcardKeyboard(e) {
  // 只在闪卡模块激活时响应
  if (currentModule !== "flashcard") return;

  switch (e.key) {
    case "ArrowLeft":
    case "a":
    case "A":
      e.preventDefault();
      navigateCard(-1);
      break;
    case "ArrowRight":
    case "d":
    case "D":
      e.preventDefault();
      navigateCard(1);
      break;
    case " ": // 空格键
      e.preventDefault();
      flipCard();
      break;
    case "1":
      e.preventDefault();
      markCardKnowledge(true); // 认识
      break;
    case "2":
      e.preventDefault();
      markCardKnowledge(false); // 不认识
      break;
  }
}

// 显示会话总结
function showSessionSummary() {
  const knownCount = Array.from(sessionKnowledge.values()).filter(
    (known) => known
  ).length;
  const unknownCount = sessionKnowledge.size - knownCount;

  const cardChinese = document.getElementById("card-chinese");
  const cardEnglish = document.getElementById("card-english");

  cardChinese.textContent = "本轮练习完成！";
  cardEnglish.innerHTML = `
        认识: ${knownCount} 个<br>
        不认识: ${unknownCount} 个<br>
        <small>切换到其他章节继续练习</small>
    `;

  // 可以考虑添加重新开始按钮或其他操作
}

// 禁用闪卡控制
function disableFlashcardControls() {
  document.getElementById("prev-card").disabled = true;
  document.getElementById("next-card").disabled = true;
  document.getElementById("know-btn").disabled = true;
  document.getElementById("unknown-btn").disabled = true;
}

// 启用闪卡控制
function enableFlashcardControls() {
  document.getElementById("know-btn").disabled = false;
  document.getElementById("unknown-btn").disabled = false;
}

// 数组洗牌函数
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
