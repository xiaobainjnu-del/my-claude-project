const DataStore = {
    STORAGE_KEY: 'easyledger_data',
    USERS_KEY: 'easyledger_users',
    SESSION_KEY: 'easyledger_session',

    getDefaultData() {
        return {
            settings: {
                theme: 'blue',
                fontSize: 'large',
                currency: '¥',
                reminderTime: '21:00',
                password: null
            },
            ledgers: [
                {
                    id: 'default',
                    name: '个人账本',
                    type: 'personal',
                    createdAt: new Date().toISOString(),
                    isDefault: true
                }
            ],
            members: [
                { id: 'self', name: '本人', ledgerId: 'default' }
            ],
            accounts: [
                { id: 'cash', name: '现金', icon: 'fa-money-bill' },
                { id: 'wechat', name: '微信', icon: 'fa-brands fa-weixin' },
                { id: 'alipay', name: '支付宝', icon: 'fa-brands fa-alipay' },
                { id: 'bank', name: '银行卡', icon: 'fa-credit-card' }
            ],
            categories: [
                { id: 'c1', name: '餐饮', type: 'expense', icon: 'fa-utensils', color: '#FFB7C5', builtIn: true },
                { id: 'c2', name: '交通', type: 'expense', icon: 'fa-bus', color: '#A2D2FF', builtIn: true },
                { id: 'c3', name: '购物', type: 'expense', icon: 'fa-bag-shopping', color: '#CDB4DB', builtIn: true },
                { id: 'c4', name: '居住', type: 'expense', icon: 'fa-house', color: '#B5EAD7', builtIn: true },
                { id: 'c5', name: '娱乐', type: 'expense', icon: 'fa-film', color: '#FFDAC1', builtIn: true },
                { id: 'c6', name: '医疗', type: 'expense', icon: 'fa-briefcase-medical', color: '#FF8FA3', builtIn: true },
                { id: 'c7', name: '教育', type: 'expense', icon: 'fa-graduation-cap', color: '#C7CEEA', builtIn: true },
                { id: 'c8', name: '人情', type: 'expense', icon: 'fa-gift', color: '#F8A5C2', builtIn: true },
                { id: 'c9', name: '通讯', type: 'expense', icon: 'fa-mobile-screen', color: '#BDE0FE', builtIn: true },
                { id: 'c10', name: '宠物', type: 'expense', icon: 'fa-paw', color: '#E2F0CB', builtIn: true },
                { id: 'c11', name: '旅行', type: 'expense', icon: 'fa-plane', color: '#FFCCBC', builtIn: true },
                { id: 'c12', name: '其他', type: 'expense', icon: 'fa-circle-question', color: '#CFD8DC', builtIn: true },
                { id: 'i1', name: '工资', type: 'income', icon: 'fa-money-bill-wave', color: '#81C784', builtIn: true },
                { id: 'i2', name: '奖金', type: 'income', icon: 'fa-trophy', color: '#FFD54F', builtIn: true },
                { id: 'i3', name: '理财', type: 'income', icon: 'fa-chart-line', color: '#64B5F6', builtIn: true },
                { id: 'i4', name: '兼职', type: 'income', icon: 'fa-briefcase', color: '#BA68C8', builtIn: true },
                { id: 'i5', name: '红包', type: 'income', icon: 'fa-envelope', color: '#FF8A80', builtIn: true },
                { id: 'i6', name: '报销', type: 'income', icon: 'fa-receipt', color: '#4DB6AC', builtIn: true },
                { id: 'i7', name: '其他', type: 'income', icon: 'fa-circle-question', color: '#CFD8DC', builtIn: true }
            ],
            transactions: [],
            budgets: {
                total: 5000,
                categories: {}
            },
            templates: []
        };
    },

    init() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            const defaultData = this.getDefaultData();
            // 添加一些示例数据
            defaultData.transactions = this.generateSampleData();
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(defaultData));
        }
    },

    generateSampleData() {
        const now = new Date();
        const sampleTransactions = [];
        const categories = ['c1', 'c2', 'c3', 'c4', 'c5'];
        const notes = ['早餐', '地铁', '超市采购', '房租', '电影票'];

        for (let i = 0; i < 8; i++) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            sampleTransactions.push({
                id: `sample_expense_${i}`,
                type: 'expense',
                amount: Math.floor(Math.random() * 200) + 20,
                categoryId: categories[i % categories.length],
                accountId: i % 2 === 0 ? 'wechat' : 'alipay',
                memberId: 'self',
                ledgerId: 'default',
                time: date.toISOString(),
                note: notes[i % notes.length],
                createdAt: date.toISOString()
            });
        }

        sampleTransactions.push({
            id: 'sample_income_1',
            type: 'income',
            amount: 8000,
            categoryId: 'i1',
            accountId: 'bank',
            memberId: 'self',
            ledgerId: 'default',
            time: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
            note: '月工资',
            createdAt: new Date().toISOString()
        });

        return sampleTransactions;
    },

    getData() {
        this.init();
        return JSON.parse(localStorage.getItem(this.STORAGE_KEY));
    },

    saveData(data) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    },

    // 交易记录相关
    addTransaction(transaction) {
        const data = this.getData();
        transaction.id = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        transaction.createdAt = new Date().toISOString();
        data.transactions.push(transaction);
        this.saveData(data);
        return transaction;
    },

    updateTransaction(id, updates) {
        const data = this.getData();
        const index = data.transactions.findIndex(t => t.id === id);
        if (index !== -1) {
            data.transactions[index] = { ...data.transactions[index], ...updates };
            this.saveData(data);
            return data.transactions[index];
        }
        return null;
    },

    deleteTransaction(id) {
        const data = this.getData();
        data.transactions = data.transactions.filter(t => t.id !== id);
        this.saveData(data);
    },

    getTransactions(filters = {}) {
        const data = this.getData();
        let transactions = data.transactions;

        if (filters.type) {
            transactions = transactions.filter(t => t.type === filters.type);
        }

        if (filters.month) {
            const targetMonth = filters.month;
            transactions = transactions.filter(t => {
                const tDate = new Date(t.time);
                return `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}` === targetMonth;
            });
        }

        if (filters.date) {
            transactions = transactions.filter(t => {
                const tDate = new Date(t.time);
                return tDate.toDateString() === new Date(filters.date).toDateString();
            });
        }

        if (filters.ledgerId) {
            transactions = transactions.filter(t => t.ledgerId === filters.ledgerId);
        }

        return transactions.sort((a, b) => new Date(b.time) - new Date(a.time));
    },

    // 统计相关
    getMonthSummary(month) {
        const transactions = this.getTransactions({ month });
        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const expense = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        return { income, expense, balance: income - expense };
    },

    getTodaySummary() {
        const today = new Date().toDateString();
        const transactions = this.getTransactions({ date: today });
        const income = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const expense = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
        return { income, expense };
    },

    getCategorySummary(month, type = 'expense') {
        const transactions = this.getTransactions({ month, type });
        const data = this.getData();
        const summary = {};

        transactions.forEach(t => {
            if (!summary[t.categoryId]) {
                summary[t.categoryId] = 0;
            }
            summary[t.categoryId] += parseFloat(t.amount);
        });

        return Object.entries(summary)
            .map(([categoryId, amount]) => {
                const category = data.categories.find(c => c.id === categoryId) || { name: '未知', color: '#CFD8DC' };
                return { categoryId, name: category.name, color: category.color, amount };
            })
            .sort((a, b) => b.amount - a.amount);
    },

    getTrendData(months = 6) {
        const result = [];
        const now = new Date();

        for (let i = months - 1; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const summary = this.getMonthSummary(monthStr);
            result.push({
                month: monthStr,
                label: `${date.getMonth() + 1}月`,
                ...summary
            });
        }

        return result;
    },

    // 账本相关
    addLedger(ledger) {
        const data = this.getData();
        ledger.id = `ledger_${Date.now()}`;
        ledger.createdAt = new Date().toISOString();
        data.ledgers.push(ledger);
        this.saveData(data);
        return ledger;
    },

    deleteLedger(id) {
        const data = this.getData();
        if (data.ledgers.length <= 1) {
            throw new Error('至少保留一个账本');
        }
        data.ledgers = data.ledgers.filter(l => l.id !== id);
        data.transactions = data.transactions.filter(t => t.ledgerId !== id);
        this.saveData(data);
    },

    // 分类相关
    addCategory(category) {
        const data = this.getData();
        category.id = `cat_${Date.now()}`;
        category.builtIn = false;
        data.categories.push(category);
        this.saveData(data);
        return category;
    },

    deleteCategory(id) {
        const data = this.getData();
        const category = data.categories.find(c => c.id === id);
        if (category && category.builtIn) {
            throw new Error('内置分类不能删除');
        }
        data.categories = data.categories.filter(c => c.id !== id);
        data.transactions.forEach(t => {
            if (t.categoryId === id) {
                t.categoryId = category.type === 'expense' ? 'c12' : 'i7';
            }
        });
        this.saveData(data);
    },

    // 预算相关
    getBudgets() {
        const data = this.getData();
        return data.budgets;
    },

    setTotalBudget(amount) {
        const data = this.getData();
        data.budgets.total = parseFloat(amount);
        this.saveData(data);
    },

    setCategoryBudget(categoryId, amount) {
        const data = this.getData();
        data.budgets.categories[categoryId] = parseFloat(amount);
        this.saveData(data);
    },

    // 设置相关
    getSettings() {
        const data = this.getData();
        return data.settings;
    },

    updateSettings(settings) {
        const data = this.getData();
        data.settings = { ...data.settings, ...settings };
        this.saveData(data);
    },

    // 数据备份与恢复
    exportData() {
        return JSON.stringify(this.getData(), null, 2);
    },

    importData(jsonString) {
        const data = JSON.parse(jsonString);
        this.saveData(data);
    },

    clearAllData() {
        localStorage.removeItem(this.STORAGE_KEY);
        this.init();
    },

    // 成员相关
    addMember(member) {
        const data = this.getData();
        member.id = `member_${Date.now()}`;
        data.members.push(member);
        this.saveData(data);
        return member;
    },

    // ========== 用户认证相关 ==========

    // 获取所有用户
    getUsers() {
        const users = localStorage.getItem(this.USERS_KEY);
        return users ? JSON.parse(users) : [];
    },

    // 保存用户列表
    saveUsers(users) {
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    },

    // 注册用户
    registerUser(username, password) {
        const users = this.getUsers();

        // 检查用户名是否已被占用
        if (users.some(u => u.username === username)) {
            throw new Error('用户名已被占用');
        }

        // 检查系统保留词
        const reservedWords = ['admin', 'system', 'root', 'easyledger'];
        if (reservedWords.includes(username.toLowerCase())) {
            throw new Error('该用户名不可用，请换一个');
        }

        // 密码强度检查
        if (password.length < 6) {
            throw new Error('密码至少需要6位');
        }

        // 创建新用户
        const newUser = {
            id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            username: username,
            passwordHash: this.hashPassword(password),
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };

        users.push(newUser);
        this.saveUsers(users);

        // 为新用户初始化个人数据
        this.initUserData(newUser.id);

        return newUser;
    },

    // 验证登录
    validateLogin(username, password) {
        const users = this.getUsers();
        const user = users.find(u => u.username === username);

        if (!user) {
            throw new Error('用户名或密码错误');
        }

        if (user.passwordHash !== this.hashPassword(password)) {
            throw new Error('用户名或密码错误');
        }

        // 更新最后登录时间
        user.lastLogin = new Date().toISOString();
        this.saveUsers(users);

        return user;
    },

    // 简单的哈希函数（实际应用中应使用更强的加密）
    hashPassword(password) {
        let hash = 0;
        const str = password + 'easyledger_salt_v1';
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16).padStart(8, '0') + this.hashString(password);
    },

    hashString(str) {
        let hash = 5381;
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) + hash) + str.charCodeAt(i);
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16);
    },

    // 检查用户名是否可用
    isUsernameAvailable(username) {
        const users = this.getUsers();
        return !users.some(u => u.username === username);
    },

    // 创建用户个人数据
    initUserData(userId) {
        const key = `${this.STORAGE_KEY}_${userId}`;
        const defaultData = this.getDefaultData();
        localStorage.setItem(key, JSON.stringify(defaultData));
    },

    // 获取当前会话
    getSession() {
        const session = localStorage.getItem(this.SESSION_KEY);
        return session ? JSON.parse(session) : null;
    },

    // 创建会话
    createSession(user, rememberMe = false) {
        const expiresAt = rememberMe
            ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            : null;

        const session = {
            userId: user.id,
            username: user.username,
            createdAt: new Date().toISOString(),
            expiresAt: expiresAt,
            rememberMe: rememberMe
        };

        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
        return session;
    },

    // 清除会话
    clearSession() {
        localStorage.removeItem(this.SESSION_KEY);
    },

    // 检查是否已登录
    isLoggedIn() {
        const session = this.getSession();
        if (!session) return false;

        if (session.expiresAt) {
            const expiresAt = new Date(session.expiresAt);
            if (expiresAt < new Date()) {
                this.clearSession();
                return false;
            }
        }

        return true;
    },

    // 获取当前用户
    getCurrentUser() {
        const session = this.getSession();
        if (!session || !this.isLoggedIn()) return null;

        const users = this.getUsers();
        return users.find(u => u.id === session.userId) || null;
    }
};

// 初始化数据
DataStore.init();
