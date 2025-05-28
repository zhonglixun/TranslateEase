// 全局变量
let vocabularyData = null;
let structureData = null;
let currentSection = null;
let currentSubsection = null;
let currentModule = "vocabulary";
let rememberedWords = new Set();
let globalEnglishVisible = false;

// 闪卡相关变量
let flashcardData = [];
let currentCardIndex = 0;
let isRandomMode = false;
let cardFlipped = false;
let sessionKnowledge = new Map(); // 当前会话的掌握情况

// 默写相关变量
let dictationData = [];
let currentDictationIndex = 0;
let dictationAnswered = 0;

// 初始化应用
document.addEventListener("DOMContentLoaded", async function () {
  try {
    // 加载数据
    await loadData();

    // 初始化界面
    initializeNavigation();
    initializeEventListeners();
    loadRememberedWords();

    // 设置默认选中第一个子章节
    if (structureData && structureData.categories.length > 0) {
      const firstCategory = structureData.categories[0];
      if (firstCategory.subcategories.length > 0) {
        const firstSubcategory = firstCategory.subcategories[0];
        selectSubsection(firstCategory.id, firstSubcategory.id);
      }
    }
  } catch (error) {
    console.error("初始化失败:", error);
    showError("应用初始化失败，请刷新页面重试。");
  }
});

// 加载数据
async function loadData() {
  try {
    const [vocabResponse, structureResponse] = await Promise.all([
      fetch("translation_vocab.json"),
      fetch("structure_overview.json"),
    ]);

    if (!vocabResponse.ok || !structureResponse.ok) {
      throw new Error("数据文件加载失败");
    }

    vocabularyData = await vocabResponse.json();
    structureData = await structureResponse.json();

    console.log("数据加载成功");
  } catch (error) {
    console.error("数据加载错误:", error);
    throw error;
  }
}

// 初始化导航栏
function initializeNavigation() {
  const navSections = document.getElementById("nav-sections");
  navSections.innerHTML = "";

  structureData.categories.forEach((category) => {
    const sectionDiv = document.createElement("div");
    sectionDiv.className = "nav-section";

    // 获取章节图标
    const iconClass = getCategoryIcon(category.name);

    sectionDiv.innerHTML = `
            <div class="section-header" data-category-id="${category.id}">
                <div class="section-title">
                    <i class="${iconClass} section-icon"></i>
                    <span>${category.name}</span>
                </div>
                <i class="fas fa-chevron-right expand-icon"></i>
            </div>
            <div class="subsection-list" data-category-id="${category.id}">
                ${category.subcategories
                  .map(
                    (sub) => `
                    <div class="subsection-item" data-category-id="${
                      category.id
                    }" data-subsection-id="${sub.id}">
                        <i class="${getSubcategoryIcon(
                          sub.name
                        )} subsection-icon"></i>
                        <span>${sub.name}</span>
                        <span class="term-count">${sub.term_count}</span>
                    </div>
                `
                  )
                  .join("")}
            </div>
        `;

    navSections.appendChild(sectionDiv);
  });
}

// 获取章节图标
function getCategoryIcon(categoryName) {
  const iconMap = {
    历史文化类: "fas fa-landmark",
    旅游地理: "fas fa-map-marked-alt",
    社会发展: "fas fa-chart-line",
  };
  return iconMap[categoryName] || "fas fa-folder";
}

// 获取子章节图标
function getSubcategoryIcon(subcategoryName) {
  const iconMap = {
    历史朝代: "fas fa-history",
    传统节日: "fas fa-calendar-alt",
    饮食文化: "fas fa-utensils",
    社会文明: "fas fa-users",
    传统文化: "fas fa-book-open",
    自然地理概况: "fas fa-mountain",
    人文地理概况: "fas fa-city",
    中国外交: "fas fa-globe-asia",
    中国经贸: "fas fa-chart-bar",
    中国科技: "fas fa-flask",
    中国环保: "fas fa-leaf",
    中国民生: "fas fa-hand-holding-heart",
  };
  return iconMap[subcategoryName] || "fas fa-file-alt";
}

// 初始化事件监听器
function initializeEventListeners() {
  const iconMap = {
    历史文化类: "fas fa-landmark",
    旅游地理: "fas fa-map-marked-alt",
    社会发展: "fas fa-chart-line",
  };
  return iconMap[categoryName] || "fas fa-folder";
}

// 初始化事件监听器
function initializeEventListeners() {
  // 导航栏事件
  document.addEventListener("click", handleNavigation);

  // 模块切换
  document.querySelectorAll(".tab-button").forEach((button) => {
    button.addEventListener("click", () => {
      const module = button.dataset.module;
      switchModule(module);
    });
  });

  // 汉堡菜单
  const hamburgerMenu = document.getElementById("hamburger-menu");
  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebar-overlay");

  hamburgerMenu.addEventListener("click", () => {
    sidebar.classList.toggle("mobile-open");
    sidebarOverlay.classList.toggle("visible");
    hamburgerMenu.classList.toggle("open"); // 添加或移除open类
  });

  // 点击遮罩关闭侧边栏
  sidebarOverlay.addEventListener("click", () => {
    sidebar.classList.remove("mobile-open");
    sidebarOverlay.classList.remove("visible");
    hamburgerMenu.classList.remove("open"); // 移除open类
  });

  // 全局搜索
  const globalSearch = document.getElementById("global-search");
  globalSearch.addEventListener("input", debounce(handleGlobalSearch, 300));

  // 词汇模块事件
  initializeVocabularyEvents();

  // 闪卡模块事件
  initializeFlashcardEvents();

  // 默写模块事件
  initializeDictationEvents();

  // 点击覆盖层关闭搜索结果
  document.getElementById("search-overlay").addEventListener("click", (e) => {
    if (e.target.id === "search-overlay") {
      hideSearchResults();
    }
  });
}

// 处理导航点击
function handleNavigation(e) {
  const sectionHeader = e.target.closest(".section-header");
  const subsectionItem = e.target.closest(".subsection-item");

  if (sectionHeader) {
    const categoryId = sectionHeader.dataset.categoryId;
    toggleSection(categoryId);
  } else if (subsectionItem) {
    const categoryId = subsectionItem.dataset.categoryId;
    const subsectionId = subsectionItem.dataset.subsectionId;
    selectSubsection(categoryId, subsectionId);
  }
}

// 切换章节展开/折叠
function toggleSection(categoryId) {
  const sectionHeader = document.querySelector(
    `[data-category-id="${categoryId}"].section-header`
  );
  const subsectionList = document.querySelector(
    `[data-category-id="${categoryId}"].subsection-list`
  );

  const isExpanded = sectionHeader.classList.contains("expanded");

  // 折叠所有其他章节
  document.querySelectorAll(".section-header").forEach((header) => {
    if (header !== sectionHeader) {
      header.classList.remove("expanded", "active");
      const otherSubsectionList = document.querySelector(
        `[data-category-id="${header.dataset.categoryId}"].subsection-list`
      );
      if (otherSubsectionList) {
        otherSubsectionList.classList.remove("expanded");
      }
    }
  });

  // 切换当前章节
  sectionHeader.classList.toggle("expanded", !isExpanded);
  sectionHeader.classList.toggle("active", !isExpanded);
  subsectionList.classList.toggle("expanded", !isExpanded);
}

// 选择子章节
function selectSubsection(categoryId, subsectionId) {
  // 更新导航状态
  document.querySelectorAll(".subsection-item").forEach((item) => {
    item.classList.remove("active");
  });

  const selectedItem = document.querySelector(
    `[data-category-id="${categoryId}"][data-subsection-id="${subsectionId}"]`
  );
  if (selectedItem) {
    selectedItem.classList.add("active");

    // 展开父章节但不折叠其他章节
    const sectionHeader = document.querySelector(
      `[data-category-id="${categoryId}"].section-header`
    );
    const subsectionList = document.querySelector(
      `[data-category-id="${categoryId}"].subsection-list`
    );
    sectionHeader.classList.add("expanded", "active");
    subsectionList.classList.add("expanded");
  }

  // 在小屏幕下关闭导航栏
  const sidebar = document.getElementById("sidebar");
  const sidebarOverlay = document.getElementById("sidebar-overlay");
  const hamburgerMenu = document.getElementById("hamburger-menu"); // 获取汉堡菜单元素
  if (sidebar.classList.contains("mobile-open")) {
    sidebar.classList.remove("mobile-open");
    sidebarOverlay.classList.remove("visible");
    hamburgerMenu.classList.remove("open"); // 移除open类，使图标恢复
  }

  // 更新当前选择
  currentSection = categoryId;
  currentSubsection = subsectionId;

  // 加载对应内容
  loadSubsectionContent();
}

// 加载子章节内容
function loadSubsectionContent() {
  if (!currentSection || !currentSubsection) return;

  const category = vocabularyData.categories.find(
    (cat) => cat.id === currentSection
  );
  if (!category) return;

  const subcategory = category.subcategories.find(
    (sub) => sub.id === currentSubsection
  );
  if (!subcategory) return;

  // 根据当前模块加载内容
  switch (currentModule) {
    case "vocabulary":
      loadVocabularyContent(subcategory.terms);
      break;
    case "flashcard":
      loadFlashcardContent(subcategory.terms);
      break;
    case "dictation":
      loadDictationContent(subcategory.terms);
      break;
  }
}

// 切换模块
function switchModule(module) {
  // 更新标签状态
  document.querySelectorAll(".tab-button").forEach((button) => {
    button.classList.remove("active");
  });
  document.querySelector(`[data-module="${module}"]`).classList.add("active");

  // 更新模块显示
  document.querySelectorAll(".module").forEach((moduleDiv) => {
    moduleDiv.classList.remove("active");
  });
  document.getElementById(`${module}-module`).classList.add("active");

  currentModule = module;

  // 重新加载内容
  loadSubsectionContent();
}

// 防抖函数
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// 显示错误信息
function showError(message) {
  // 简单的错误显示，可以后续改进
  alert(message);
}

// 本地存储相关函数
function saveRememberedWords() {
  localStorage.setItem("rememberedWords", JSON.stringify([...rememberedWords]));
}

function loadRememberedWords() {
  const saved = localStorage.getItem("rememberedWords");
  if (saved) {
    rememberedWords = new Set(JSON.parse(saved));
  }
}

function isWordRemembered(chinese, english) {
  return rememberedWords.has(`${chinese}|${english}`);
}

function toggleWordRemembered(chinese, english) {
  const key = `${chinese}|${english}`;
  if (rememberedWords.has(key)) {
    rememberedWords.delete(key);
  } else {
    rememberedWords.add(key);
  }
  saveRememberedWords();
}
