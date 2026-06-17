/**
 * EasyLedger 主应用逻辑
 */
const App = {
    currentMonth: new Date(),
    currentView: 'dashboard',
    currentTransactionType: 'expense',
    selectedCategory: null,

    init() {
        this.setupNavigation();
        this.setupTopBar();
        this.setupTransactionForm();
        this.setupLedgerManagement();
        this.setupCategoryManagement();
        this.setupBudgetManagement();
        this.setupImport();
        this.setupSettings();
        this.applySettings();

        this.renderDashboard();
        this.updateCurrentDate();
    },

    // ==================== 导航 ====================
    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        const views = document.querySelectorAll('.view');

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const viewName = item.dataset.view;
                this.switchView(viewName);

                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');

                // 移动端关闭侧边栏
                if (window.innerWidth <= 992) {
                    document.getElementById('sidebar').classList.remove('show');
                }
            });
        });

        document.querySelectorAll('.view-all').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const viewName = link.dataset.view;
                this.switchView(viewName);
                navItems.forEach(nav => {
                    nav.classList.toggle('active', nav.dataset.view === viewName);
                });
            });
        });
    },

    switchView(viewName) {
        this.currentView = viewName;
        document.querySelectorAll('.view').forEach(view => {
            view.classList.toggle('active', view.id === viewName);
        });

        // 根据视图刷新数据
        switch (viewName) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'transaction':
                this.renderTransactionForm();
                break;
            case 'ledgers':
                this.renderLedgers();
                break;
            case 'categories':
                this.renderCategories();
                break;
            case 'budget':
                this.renderBudget();
                break;
            case 'statistics':
                this.renderStatistics();
                break;
            case 'settings':
                this.renderSettings();
                break;
        }
    },

    // ==================== 顶部栏 ====================
    setupTopBar() {
        document.getElementById('menuToggle').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('show');
        });

        document.getElementById('fontSizeToggle').addEventListener('click', () => {
            const settings = DataStore.getSettings();
            const sizes = ['normal', 'large', 'largest'];
            const currentIndex = sizes.indexOf(settings.fontSize);
            const nextSize = sizes[(currentIndex + 1) % sizes.length];
            DataStore.updateSettings({ fontSize: nextSize });
            this.applySettings();
            Utils.showToast(`字体大小已切换为 ${nextSize === 'normal' ? '标准' : nextSize === 'large' ? '偏大' : '最大'}`);
        });

        document.getElementById('themeToggle').addEventListener('click', () => {
            const settings = DataStore.getSettings();
            const newTheme = settings.theme === 'dark' ? 'blue' : 'dark';
            DataStore.updateSettings({ theme: newTheme });
            this.applySettings();
            Utils.showToast(`已切换为 ${newTheme === 'dark' ? '深色模式' : '粉蓝主题'}`);
        });
    },

    updateCurrentDate() {
        const now = new Date();
        const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
        document.getElementById('currentDate').textContent = now.toLocaleDateString('zh-CN', options);
    },

    // ==================== 设置应用 ====================
    applySettings() {
        const settings = DataStore.getSettings();
        document.body.classList.remove('font-normal', 'font-large', 'font-largest', 'dark-theme');
        document.body.classList.add(`font-${settings.fontSize}`);

        if (settings.theme === 'dark') {
            document.body.classList.add('dark-theme');
        }
    },

    // ==================== 首页看板 ====================
    renderDashboard() {
        const monthStr = Utils.getMonthString(this.currentMonth);
        document.getElementById('currentMonth').textContent = Utils.formatMonth(this.currentMonth);

        // 月度汇总
        const summary = DataStore.getMonthSummary(monthStr);
        document.getElementById('monthIncome').textContent = Utils.formatMoney(summary.income);
        document.getElementById('monthExpense').textContent = Utils.formatMoney(summary.expense);
        document.getElementById('monthBalance').textContent = Utils.formatMoney(summary.balance);

        // 今日汇总
        const today = DataStore.getTodaySummary();
        document.getElementById('todayIncome').textContent = Utils.formatMoney(today.income);
        document.getElementById('todayExpense').textContent = Utils.formatMoney(today.expense);

        // 预算进度
        this.renderBudgetProgress(monthStr);

        // 最近交易
        this.renderRecentTransactions();

        // 月份切换
        document.getElementById('prevMonth').onclick = () => {
            this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
            this.renderDashboard();
        };
        document.getElementById('nextMonth').onclick = () => {
            this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
            this.renderDashboard();
        };
    },

    renderBudgetProgress(monthStr) {
        const budgets = DataStore.getBudgets();
        const summary = DataStore.getMonthSummary(monthStr);
        const total = budgets.total || 0;
        const used = summary.expense;
        const percentage = total > 0 ? Math.min((used / total) * 100, 100) : 0;
        const remaining = Math.max(total - used, 0);

        document.getElementById('budgetAmount').textContent = Utils.formatMoney(total);
        document.getElementById('budgetUsedText').textContent = `已用 ${percentage.toFixed(1)}%`;
        document.getElementById('budgetRemaining').textContent = `剩余 ${Utils.formatMoney(remaining)}`;

        const fill = document.getElementById('budgetProgressFill');
        fill.style.width = `${percentage}%`;
        fill.classList.remove('warning', 'danger');

        if (percentage >= 100) {
            fill.classList.add('danger');
        } else if (percentage >= 80) {
            fill.classList.add('warning');
        }
    },

    renderRecentTransactions() {
        const container = document.getElementById('recentTransactions');
        const transactions = DataStore.getTransactions().slice(0, 5);
        const data = DataStore.getData();

        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-receipt"></i>
                    <p>暂无记录，点击"记一笔"开始记账吧</p>
                </div>
            `;
            return;
        }

        container.innerHTML = transactions.map(t => {
            const category = data.categories.find(c => c.id === t.categoryId);
            const account = data.accounts.find(a => a.id === t.accountId);
            return `
                <div class="transaction-item">
                    <div class="transaction-main">
                        <div class="transaction-icon">
                            <i class="fa-solid ${category ? category.icon : 'fa-question'}"></i>
                        </div>
                        <div class="transaction-info">
                            <h4>${category ? category.name : '未知分类'}${t.note ? ` · ${t.note}` : ''}</h4>
                            <p>${Utils.formatDate(t.time)} · ${account ? account.name : ''}</p>
                        </div>
                    </div>
                    <div class="transaction-amount ${t.type}">
                        ${t.type === 'income' ? '+' : '-'}${Utils.formatMoney(t.amount)}
                    </div>
                </div>
            `;
        }).join('');
    },

    // ==================== 记账 ====================
    renderTransactionForm() {
        const data = DataStore.getData();
        const type = this.currentTransactionType;

        // 标签页
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.type === type);
        });

        // 分类网格
        const categories = data.categories.filter(c => c.type === (type === 'transfer' ? 'expense' : type));
        const grid = document.getElementById('categoryGrid');
        grid.innerHTML = categories.map(c => `
            <div class="category-option ${this.selectedCategory === c.id ? 'active' : ''}" data-category="${c.id}">
                <i class="fa-solid ${c.icon}"></i>
                <span>${c.name}</span>
            </div>
        `).join('');

        document.querySelectorAll('.category-option').forEach(opt => {
            opt.addEventListener('click', () => {
                document.querySelectorAll('.category-option').forEach(o => o.classList.remove('active'));
                opt.classList.add('active');
                this.selectedCategory = opt.dataset.category;
            });
        });

        if (!this.selectedCategory && categories.length > 0) {
            this.selectedCategory = categories[0].id;
            const firstOption = grid.querySelector('.category-option');
            if (firstOption) firstOption.classList.add('active');
        }

        // 设置默认时间
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        document.getElementById('transactionTime').value = now.toISOString().slice(0, 16);
    },

    setupTransactionForm() {
        // 标签切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.currentTransactionType = btn.dataset.type;
                this.selectedCategory = null;
                this.renderTransactionForm();
            });
        });

        // 表单提交
        document.getElementById('transactionForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTransaction();
        });

        // 存为模板
        document.getElementById('saveTemplate').addEventListener('click', () => {
            Utils.showToast('模板功能将在后续版本完善');
        });
    },

    saveTransaction() {
        const amount = parseFloat(document.getElementById('amount').value);
        const time = document.getElementById('transactionTime').value;
        const accountId = document.getElementById('account').value;
        const memberId = document.getElementById('member').value;
        const note = document.getElementById('note').value;

        if (!amount || amount <= 0) {
            Utils.showToast('请输入有效金额', 'error');
            return;
        }

        if (!this.selectedCategory) {
            Utils.showToast('请选择分类', 'error');
            return;
        }

        const transaction = {
            type: this.currentTransactionType,
            amount: amount,
            categoryId: this.selectedCategory,
            accountId: accountId,
            memberId: memberId,
            ledgerId: 'default',
            time: new Date(time).toISOString(),
            note: note
        };

        DataStore.addTransaction(transaction);
        Utils.showToast('记账成功！');

        // 重置表单
        document.getElementById('transactionForm').reset();
        this.selectedCategory = null;
        this.renderTransactionForm();
    },

    // ==================== 账本管理 ====================
    renderLedgers() {
        const data = DataStore.getData();
        const container = document.getElementById('ledgerList');

        container.innerHTML = data.ledgers.map(ledger => {
            const count = data.transactions.filter(t => t.ledgerId === ledger.id).length;
            return `
                <div class="ledger-item">
                    <div class="ledger-main">
                        <div class="ledger-icon">
                            <i class="fa-solid ${ledger.type === 'family' ? 'fa-people-roof' : 'fa-book'}"></i>
                        </div>
                        <div class="ledger-info">
                            <h4>${ledger.name} ${ledger.isDefault ? '<span style="color: var(--primary); font-size: 0.8em;">(默认)</span>' : ''}</h4>
                            <p>${ledger.type === 'family' ? '家庭账本' : '个人账本'} · ${count} 笔记录</p>
                        </div>
                    </div>
                    <div class="item-actions">
                        ${!ledger.isDefault ? `<button onclick="App.setDefaultLedger('${ledger.id}')" title="设为默认"><i class="fa-solid fa-check"></i></button>` : ''}
                        ${!ledger.isDefault ? `<button onclick="App.deleteLedger('${ledger.id}')" title="删除"><i class="fa-solid fa-trash"></i></button>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    },

    setupLedgerManagement() {
        document.getElementById('addLedgerBtn').addEventListener('click', () => {
            Utils.showModal(
                '新建账本',
                `
                    <div class="form-group">
                        <label>账本名称</label>
                        <input type="text" id="newLedgerName" placeholder="例如：家庭账本">
                    </div>
                    <div class="form-group">
                        <label>账本类型</label>
                        <select id="newLedgerType">
                            <option value="personal">个人账本</option>
                            <option value="family">家庭账本</option>
                        </select>
                    </div>
                `,
                {
                    confirmText: '创建',
                    onConfirm: () => {
                        const name = document.getElementById('newLedgerName').value.trim();
                        const type = document.getElementById('newLedgerType').value;
                        if (name) {
                            DataStore.addLedger({ name, type });
                            Utils.showToast('账本创建成功');
                            this.renderLedgers();
                        }
                    }
                }
            );
        });
    },

    setDefaultLedger(id) {
        const data = DataStore.getData();
        data.ledgers.forEach(l => l.isDefault = false);
        const ledger = data.ledgers.find(l => l.id === id);
        if (ledger) ledger.isDefault = true;
        DataStore.saveData(data);
        this.renderLedgers();
        Utils.showToast('默认账本已更新');
    },

    deleteLedger(id) {
        Utils.showModal(
            '删除账本',
            '删除账本将同时删除该账本下的所有记录，是否继续？',
            {
                confirmText: '删除',
                onConfirm: () => {
                    try {
                        DataStore.deleteLedger(id);
                        Utils.showToast('账本已删除');
                        this.renderLedgers();
                    } catch (e) {
                        Utils.showToast(e.message, 'error');
                    }
                }
            }
        );
    },

    // ==================== 分类管理 ====================
    renderCategories() {
        const data = DataStore.getData();
        const renderList = (containerId, type) => {
            const container = document.getElementById(containerId);
            const categories = data.categories.filter(c => c.type === type);

            container.innerHTML = categories.map(c => `
                <div class="category-item">
                    <div class="category-main">
                        <div class="category-icon" style="color: ${c.color}">
                            <i class="fa-solid ${c.icon}"></i>
                        </div>
                        <div class="category-info">
                            <h4>${c.name}</h4>
                            <p>${c.builtIn ? '内置分类' : '自定义分类'}</p>
                        </div>
                    </div>
                    <div class="item-actions">
                        ${!c.builtIn ? `<button onclick="App.deleteCategory('${c.id}')" title="删除"><i class="fa-solid fa-trash"></i></button>` : ''}
                    </div>
                </div>
            `).join('');
        };

        renderList('expenseCategoryList', 'expense');
        renderList('incomeCategoryList', 'income');
    },

    setupCategoryManagement() {
        const addCategory = (type) => {
            const typeName = type === 'expense' ? '支出' : '收入';
            Utils.showModal(
                `新增${typeName}分类`,
                `
                    <div class="form-group">
                        <label>分类名称</label>
                        <input type="text" id="newCategoryName" placeholder="例如：健身">
                    </div>
                `,
                {
                    confirmText: '添加',
                    onConfirm: () => {
                        const name = document.getElementById('newCategoryName').value.trim();
                        if (name) {
                            DataStore.addCategory({
                                name,
                                type,
                                icon: 'fa-tag',
                                color: '#A2D2FF'
                            });
                            Utils.showToast('分类添加成功');
                            this.renderCategories();
                        }
                    }
                }
            );
        };

        document.getElementById('addCategoryBtn').addEventListener('click', () => addCategory('expense'));
        document.getElementById('addIncomeCategoryBtn').addEventListener('click', () => addCategory('income'));
    },

    deleteCategory(id) {
        Utils.showModal(
            '删除分类',
            '删除后，该分类下的记录将移动到"其他"分类，是否继续？',
            {
                confirmText: '删除',
                onConfirm: () => {
                    try {
                        DataStore.deleteCategory(id);
                        Utils.showToast('分类已删除');
                        this.renderCategories();
                    } catch (e) {
                        Utils.showToast(e.message, 'error');
                    }
                }
            }
        );
    },

    // ==================== 预算管理 ====================
    renderBudget() {
        const data = DataStore.getData();
        const budgets = DataStore.getBudgets();
        const monthStr = Utils.getMonthString(new Date());
        const summary = DataStore.getMonthSummary(monthStr);

        document.getElementById('totalBudget').value = budgets.total || '';

        const expenseCategories = data.categories.filter(c => c.type === 'expense');
        const categorySummary = DataStore.getCategorySummary(monthStr, 'expense');
        const summaryMap = {};
        categorySummary.forEach(c => summaryMap[c.categoryId] = c.amount);

        const container = document.getElementById('budgetCategoryList');
        container.innerHTML = expenseCategories.map(c => {
            const budget = budgets.categories[c.id] || 0;
            const used = summaryMap[c.id] || 0;
            const percentage = budget > 0 ? Math.min((used / budget) * 100, 100) : 0;

            return `
                <div class="budget-item">
                    <div class="budget-category">
                        <div class="category-icon" style="color: ${c.color}">
                            <i class="fa-solid ${c.icon}"></i>
                        </div>
                        <span>${c.name}</span>
                    </div>
                    <div class="budget-bar-wrapper">
                        <div class="budget-bar">
                            <div class="budget-bar-fill ${percentage >= 100 ? 'danger' : percentage >= 80 ? 'warning' : ''}" style="width: ${percentage}%"></div>
                        </div>
                        <div style="font-size: 0.8rem; color: var(--text-light);">
                            已用 ${Utils.formatMoney(used)} / 预算 ${Utils.formatMoney(budget)}
                        </div>
                    </div>
                    <div class="budget-amount">
                        <input type="number" class="category-budget-input" data-category="${c.id}" value="${budget || ''}" placeholder="预算" style="width: 100px; padding: 0.5rem; border: 2px solid var(--border); border-radius: 8px;">
                    </div>
                </div>
            `;
        }).join('');

        // 绑定分类预算输入
        document.querySelectorAll('.category-budget-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const categoryId = e.target.dataset.category;
                const amount = parseFloat(e.target.value) || 0;
                DataStore.setCategoryBudget(categoryId, amount);
                Utils.showToast('分类预算已更新');
                this.renderBudget();
            });
        });
    },

    setupBudgetManagement() {
        document.getElementById('saveTotalBudget').addEventListener('click', () => {
            const amount = parseFloat(document.getElementById('totalBudget').value) || 0;
            DataStore.setTotalBudget(amount);
            Utils.showToast('月度总预算已保存');
            this.renderBudget();
        });
    },

    // ==================== 统计汇总 ====================
    renderStatistics() {
        const monthStr = Utils.getMonthString(new Date());
        const trendData = DataStore.getTrendData(6);
        const categoryData = DataStore.getCategorySummary(monthStr, 'expense');

        Charts.initTrendChart(trendData);
        Charts.initCategoryChart(categoryData);

        // 月度报表
        const transactions = DataStore.getTransactions({ month: monthStr });
        const tbody = document.querySelector('#monthReport tbody');
        const data = DataStore.getData();

        tbody.innerHTML = transactions.map(t => {
            const category = data.categories.find(c => c.id === t.categoryId);
            const account = data.accounts.find(a => a.id === t.accountId);
            const member = data.members.find(m => m.id === t.memberId);

            return `
                <tr>
                    <td>${Utils.formatShortDate(t.time)}</td>
                    <td>${t.type === 'income' ? '收入' : t.type === 'expense' ? '支出' : '转账'}</td>
                    <td>${category ? category.name : '未知'}</td>
                    <td>${account ? account.name : ''}</td>
                    <td>${member ? member.name : ''}</td>
                    <td class="${t.type === 'income' ? 'amount-income' : 'amount-expense'}">${t.type === 'income' ? '+' : '-'}${Utils.formatMoney(t.amount)}</td>
                    <td>${t.note || '-'}</td>
                </tr>
            `;
        }).join('');

        document.getElementById('exportReport').addEventListener('click', () => {
            let csv = '﻿日期,类型,分类,账户,成员,金额,备注\n';
            transactions.forEach(t => {
                const category = data.categories.find(c => c.id === t.categoryId);
                const account = data.accounts.find(a => a.id === t.accountId);
                const member = data.members.find(m => m.id === t.memberId);
                csv += `${t.time},${t.type},${category ? category.name : ''},${account ? account.name : ''},${member ? member.name : ''},${t.type === 'income' ? '+' : '-'}${t.amount},${t.note || ''}\n`;
            });
            Utils.downloadCSV(csv, `月度报表_${monthStr}.csv`);
            Utils.showToast('报表已导出');
        });
    },

    // ==================== 账单导入 ====================
    setupImport() {
        const handleFileImport = (file, type) => {
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const result = this.parseBillCSV(e.target.result, type);
                    this.showImportReport(result);
                    Utils.showToast(`成功导入 ${result.imported} 条记录`);
                    this.renderDashboard();
                } catch (err) {
                    Utils.showToast('文件解析失败：' + err.message, 'error');
                }
            };
            reader.readAsText(file);
        };

        document.getElementById('wechatImport').addEventListener('change', (e) => {
            handleFileImport(e.target.files[0], 'wechat');
            e.target.value = '';
        });

        document.getElementById('alipayImport').addEventListener('change', (e) => {
            handleFileImport(e.target.files[0], 'alipay');
            e.target.value = '';
        });
    },

    parseBillCSV(csvText, type) {
        const rows = Utils.parseCSV(csvText);
        const data = DataStore.getData();
        let imported = 0;
        let skipped = 0;
        let pending = 0;

        rows.forEach(row => {
            try {
                let amount, time, note, isExpense;

                if (type === 'wechat') {
                    // 微信账单常见字段
                    amount = parseFloat(row['金额(元)'] || row['金额'] || '0');
                    time = row['交易时间'] || row['时间'];
                    note = row['商品'] || row['交易类型'] || '';
                    const direction = row['收/支'] || '';
                    isExpense = direction === '支出';
                    if (direction !== '收入' && direction !== '支出') return;
                } else {
                    // 支付宝账单常见字段
                    amount = parseFloat(row['金额（元）'] || row['金额'] || '0');
                    time = row['交易创建时间'] || row['时间'];
                    note = row['商品名称'] || row['交易对方'] || '';
                    const direction = row['收/支'] || '';
                    isExpense = direction === '支出';
                    if (direction !== '收入' && direction !== '支出') return;
                }

                if (!amount || !time) return;

                // 去重检查
                const fingerprint = `${time}_${amount}_${note}`;
                const exists = data.transactions.some(t => {
                    const tNote = t.note || '';
                    return `${t.time}_${t.amount}_${tNote}` === fingerprint;
                });

                if (exists) {
                    skipped++;
                    return;
                }

                // 自动分类映射
                let categoryId = isExpense ? 'c12' : 'i7';
                const keywordMap = {
                    '餐饮': ['美团', '饿了么', '餐厅', '咖啡', '奶茶', '肯德基', '麦当劳', '星巴克'],
                    '交通': ['滴滴', '地铁', '公交', '加油', '打车', '高铁'],
                    '购物': ['淘宝', '京东', '拼多多', '天猫', '超市'],
                    '居住': ['房租', '水电', '物业', '宽带'],
                    '娱乐': ['电影', '视频', '游戏', '会员', '音乐']
                };

                for (const [catName, keywords] of Object.entries(keywordMap)) {
                    if (keywords.some(k => note.includes(k))) {
                        const cat = data.categories.find(c => c.name === catName && c.type === 'expense');
                        if (cat) categoryId = cat.id;
                        break;
                    }
                }

                DataStore.addTransaction({
                    type: isExpense ? 'expense' : 'income',
                    amount: amount,
                    categoryId: categoryId,
                    accountId: type === 'wechat' ? 'wechat' : 'alipay',
                    memberId: 'self',
                    ledgerId: 'default',
                    time: new Date(time).toISOString(),
                    note: note
                });

                imported++;
            } catch (err) {
                skipped++;
            }
        });

        return { total: rows.length, imported, skipped, pending };
    },

    showImportReport(result) {
        const card = document.getElementById('importReportCard');
        const stats = document.getElementById('importReportStats');

        card.style.display = 'block';
        stats.innerHTML = `
            <div class="report-stat">
                <span class="stat-value">${result.total}</span>
                <span class="stat-label">总条数</span>
            </div>
            <div class="report-stat">
                <span class="stat-value" style="color: var(--income)">${result.imported}</span>
                <span class="stat-label">成功导入</span>
            </div>
            <div class="report-stat">
                <span class="stat-value" style="color: var(--text-light)">${result.skipped}</span>
                <span class="stat-label">已跳过</span>
            </div>
            <div class="report-stat">
                <span class="stat-value" style="color: var(--warning)">${result.pending}</span>
                <span class="stat-label">待确认</span>
            </div>
        `;
    },

    // ==================== 设置中心 ====================
    renderSettings() {
        const settings = DataStore.getSettings();
        document.getElementById('themeSetting').value = settings.theme;
        document.getElementById('fontSizeSetting').value = settings.fontSize;
        document.getElementById('reminderTime').value = settings.reminderTime || '21:00';
    },

    setupSettings() {
        document.getElementById('themeSetting').addEventListener('change', (e) => {
            DataStore.updateSettings({ theme: e.target.value });
            this.applySettings();
            Utils.showToast('主题已更新');
        });

        document.getElementById('fontSizeSetting').addEventListener('change', (e) => {
            DataStore.updateSettings({ fontSize: e.target.value });
            this.applySettings();
            Utils.showToast('字体大小已更新');
        });

        document.getElementById('reminderTime').addEventListener('change', (e) => {
            DataStore.updateSettings({ reminderTime: e.target.value });
            Utils.showToast('提醒时间已保存');
        });

        document.getElementById('setPassword').addEventListener('click', () => {
            Utils.showModal(
                '设置密码锁',
                '<div class="form-group"><label>4 位数字密码</label><input type="password" id="newPassword" maxlength="4" placeholder="0000"></div>',
                {
                    confirmText: '保存',
                    onConfirm: () => {
                        const pwd = document.getElementById('newPassword').value;
                        if (pwd.length === 4) {
                            DataStore.updateSettings({ password: pwd });
                            Utils.showToast('密码已设置');
                        } else {
                            Utils.showToast('请输入 4 位密码', 'error');
                        }
                    }
                }
            );
        });

        document.getElementById('backupData').addEventListener('click', () => {
            const data = DataStore.exportData();
            Utils.downloadJSON(data, `easyledger_backup_${Utils.getCurrentMonthString()}.json`);
            Utils.showToast('数据备份已下载');
        });

        document.getElementById('exportData').addEventListener('click', () => {
            const data = DataStore.getData();
            let csv = '﻿日期,类型,分类,账户,成员,金额,备注\n';
            data.transactions.forEach(t => {
                const category = data.categories.find(c => c.id === t.categoryId);
                const account = data.accounts.find(a => a.id === t.accountId);
                const member = data.members.find(m => m.id === t.memberId);
                csv += `${t.time},${t.type},${category ? category.name : ''},${account ? account.name : ''},${member ? member.name : ''},${t.type === 'income' ? '+' : '-'}${t.amount},${t.note || ''}\n`;
            });
            Utils.downloadCSV(csv, `easyledger_export_${Utils.getCurrentMonthString()}.csv`);
            Utils.showToast('数据已导出');
        });

        document.getElementById('clearData').addEventListener('click', () => {
            Utils.showModal(
                '清理数据',
                '此操作将清除所有数据并恢复初始状态，是否继续？',
                {
                    confirmText: '清理',
                    onConfirm: () => {
                        DataStore.clearAllData();
                        Utils.showToast('数据已清理');
                        this.renderDashboard();
                    }
                }
            );
        });
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
