// 词汇浏览模块相关函数

// 初始化词汇模块事件
function initializeVocabularyEvents() {
  // 全局切换按钮
  const globalToggle = document.getElementById("global-toggle");
  globalToggle.addEventListener("click", toggleAllEnglish);
  globalToggle.addEventListener("mouseenter", (e) => {
    showTooltip(e.currentTarget, "空格键 (显示/隐藏所有英文)");
  });
  globalToggle.addEventListener("mouseleave", hideTooltip);

  // 词汇搜索
  const vocabSearch = document.getElementById("vocab-search");
  vocabSearch.addEventListener("input", debounce(handleVocabSearch, 300));

  // 键盘快捷键
  document.addEventListener("keydown", handleVocabularyKeyboard);
}

// 加载词汇内容
function loadVocabularyContent(terms) {
  const vocabularyList = document.getElementById("vocabulary-list");
  vocabularyList.innerHTML = "";

  if (!terms || terms.length === 0) {
    vocabularyList.innerHTML =
      '<div class="no-content">该章节暂无词汇内容</div>';
    return;
  }

  terms.forEach((term, index) => {
    const isRemembered = isWordRemembered(term.chinese, term.english);
    const vocabItem = createVocabItem(term, index, isRemembered);
    vocabularyList.appendChild(vocabItem);
  });

  // 重置全局显示状态
  globalEnglishVisible = false;
  updateGlobalToggleButton();
}

// 创建词汇项目
function createVocabItem(term, index, isRemembered) {
  const vocabItem = document.createElement("div");
  vocabItem.className = "vocab-item";
  vocabItem.dataset.index = index;

  const rememberedClass = isRemembered ? "remembered" : "not-remembered";
  const rememberedIcon = isRemembered ? "fas fa-check-square" : "far fa-square";

  vocabItem.innerHTML = `
        <div class="vocab-header">
            <div class="chinese-term">${term.chinese}</div>
            <div class="vocab-controls">
                <button class="remember-btn ${rememberedClass}" data-index="${index}" data-chinese="${term.chinese}" data-english="${term.english}">
                    <i class="${rememberedIcon}"></i>
                </button>
                <button class="toggle-btn" data-index="${index}">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
        <div class="english-term" data-index="${index}">
            ${term.english}
        </div>
    `;

  // 添加事件监听器
  const toggleBtn = vocabItem.querySelector(".toggle-btn");
  const rememberBtn = vocabItem.querySelector(".remember-btn");

  toggleBtn.addEventListener("click", () => toggleEnglishVisibility(index));
  rememberBtn.addEventListener("click", (e) => {
    const chinese = e.target.closest(".remember-btn").dataset.chinese;
    const english = e.target.closest(".remember-btn").dataset.english;
    toggleRememberStatus(chinese, english, e.target.closest(".remember-btn"));
  });

  return vocabItem;
}

// 处理词汇模块键盘快捷键
function handleVocabularyKeyboard(e) {
  // 只在词汇模块激活时响应
  if (currentModule !== "vocabulary") return;

  // 检查焦点是否在输入框中
  const activeElement = document.activeElement;
  if (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA') {
    return; // 如果焦点在输入框或文本区域，则不执行快捷键操作
  }

  if (e.key === " ") {
    // 空格键
    e.preventDefault();
    toggleAllEnglish();
  }
}

// 切换单个词汇的英文显示
function toggleEnglishVisibility(index) {
  const englishTerm = document.querySelector(
    `[data-index="${index}"].english-term`
  );
  const toggleBtn = document.querySelector(
    `[data-index="${index}"].toggle-btn`
  );

  if (englishTerm.classList.contains("visible")) {
    englishTerm.classList.remove("visible");
    toggleBtn.innerHTML = '<i class="fas fa-eye"></i>';
  } else {
    englishTerm.classList.add("visible");
    toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
  }
}

// 切换所有英文显示
function toggleAllEnglish() {
  const englishTerms = document.querySelectorAll(".english-term");
  const toggleBtns = document.querySelectorAll(".toggle-btn");

  globalEnglishVisible = !globalEnglishVisible;

  englishTerms.forEach((term, index) => {
    if (globalEnglishVisible) {
      term.classList.add("visible");
      toggleBtns[index].innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
      term.classList.remove("visible");
      toggleBtns[index].innerHTML = '<i class="fas fa-eye"></i>';
    }
  });

  updateGlobalToggleButton();
}

// 更新全局切换按钮
function updateGlobalToggleButton() {
  const globalToggle = document.getElementById("global-toggle");
  if (globalEnglishVisible) {
    globalToggle.innerHTML = '<i class="fas fa-eye-slash"></i> 隐藏所有英文';
  } else {
    globalToggle.innerHTML = '<i class="fas fa-eye"></i> 显示所有英文';
  }
}

// 切换记住状态
function toggleRememberStatus(chinese, english, button) {
  toggleWordRemembered(chinese, english);
  const isRemembered = isWordRemembered(chinese, english);

  if (isRemembered) {
    button.className = "remember-btn remembered";
    button.innerHTML = '<i class="fas fa-check-square"></i>';
  } else {
    button.className = "remember-btn not-remembered";
    button.innerHTML = '<i class="far fa-square"></i>';
  }
}

// 处理词汇搜索
function handleVocabSearch(e) {
  const searchTerm = e.target.value.toLowerCase().trim();
  const vocabItems = document.querySelectorAll(".vocab-item");

  if (!searchTerm) {
    // 显示所有项目
    vocabItems.forEach((item) => {
      item.style.display = "block";
    });
    return;
  }

  // 获取当前章节的词汇数据
  const category = vocabularyData.categories.find(
    (cat) => cat.id === currentSection
  );
  if (!category) return;

  const subcategory = category.subcategories.find(
    (sub) => sub.id === currentSubsection
  );
  if (!subcategory) return;

  // 过滤显示
  vocabItems.forEach((item, index) => {
    const term = subcategory.terms[index];
    if (term) {
      const matchesChinese = term.chinese.toLowerCase().includes(searchTerm);
      const matchesEnglish = term.english.toLowerCase().includes(searchTerm);

      if (matchesChinese || matchesEnglish) {
        item.style.display = "block";
      } else {
        item.style.display = "none";
      }
    }
  });
}

// 全局搜索处理
function handleGlobalSearch(e) {
  const searchTerm = e.target.value.toLowerCase().trim();

  if (!searchTerm) {
    hideSearchResults();
    return;
  }

  if (searchTerm.length < 2) {
    return; // 至少输入2个字符才开始搜索
  }

  const results = performGlobalSearch(searchTerm);
  displaySearchResults(results);
}

// 执行全局搜索
function performGlobalSearch(searchTerm) {
  const results = [];

  vocabularyData.categories.forEach((category) => {
    category.subcategories.forEach((subcategory) => {
      subcategory.terms.forEach((term) => {
        const matchesChinese = term.chinese.toLowerCase().includes(searchTerm);
        const matchesEnglish = term.english.toLowerCase().includes(searchTerm);

        if (matchesChinese || matchesEnglish) {
          results.push({
            term: term,
            category: category.name,
            subcategory: subcategory.name,
            categoryId: category.id,
            subcategoryId: subcategory.id,
          });
        }
      });
    });
  });

  return results;
}

// 显示搜索结果
function displaySearchResults(results) {
  const searchOverlay = document.getElementById("search-overlay");
  const searchResultsContainer = document.getElementById("search-results");

  if (results.length === 0) {
    searchResultsContainer.innerHTML =
      '<div class="no-results">未找到匹配的词汇</div>';
  } else {
    searchResultsContainer.innerHTML = `
            <h3>搜索结果 (${results.length})</h3>
            ${results
              .map(
                (result) => `
                <div class="search-result-item" data-category-id="${result.categoryId}" data-subcategory-id="${result.subcategoryId}">
                    <div class="result-chinese">${result.term.chinese}</div>
                    <div class="result-english">${result.term.english}</div>
                    <div class="result-category">${result.category} > ${result.subcategory}</div>
                </div>
            `
              )
              .join("")}
        `;

    // 添加点击事件
    searchResultsContainer
      .querySelectorAll(".search-result-item")
      .forEach((item) => {
        item.addEventListener("click", () => {
          const categoryId = item.dataset.categoryId;
          const subcategoryId = item.dataset.subcategoryId;
          selectSubsection(categoryId, subcategoryId);
          hideSearchResults();

          // 清空搜索框
          document.getElementById("global-search").value = "";
        });
      });
  }

  searchOverlay.classList.add("visible");
}

// 隐藏搜索结果
function hideSearchResults() {
  const searchOverlay = document.getElementById("search-overlay");
  searchOverlay.classList.remove("visible");
}
