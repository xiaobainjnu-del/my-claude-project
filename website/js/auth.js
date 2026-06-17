/**
 * EasyLedger 用户认证模块
 */
const Auth = {
    failedAttempts: 0,
    lockUntil: null,

    init() {
        this.checkAuth();
        this.setupAuthTabs();
        this.setupLoginForm();
        this.setupRegisterForm();
        this.setupLogout();
        this.setupUsernameCheck();
    },

    // 检查是否已登录
    checkAuth() {
        if (DataStore.isLoggedIn()) {
            this.showApp();
        } else {
            this.showAuthPage();
        }
    },

    // 显示认证页面
    showAuthPage() {
        const authPage = document.getElementById('authPage');
        const appContainer = document.getElementById('appContainer');
        if (authPage) {
            authPage.style.display = 'flex';
            authPage.classList.add('show');
        }
        if (appContainer) appContainer.style.display = 'none';
    },

    // 显示主应用
    showApp() {
        const authPage = document.getElementById('authPage');
        const appContainer = document.getElementById('appContainer');
        if (authPage) {
            authPage.style.display = 'none';
            authPage.classList.remove('show');
        }
        if (appContainer) {
            appContainer.style.display = 'flex';
        }

        // 更新侧边栏用户名
        const user = DataStore.getCurrentUser();
        if (user) {
            const sidebarUsername = document.getElementById('sidebarUsername');
            if (sidebarUsername) {
                sidebarUsername.textContent = user.username;
            }
        }
    },

    // 设置认证标签页切换
    setupAuthTabs() {
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const authType = tab.dataset.auth;
                this.switchAuthTab(authType);
            });
        });
    },

    // 切换认证标签页
    switchAuthTab(type) {
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.auth === type);
        });

        const loginCard = document.getElementById('loginCard');
        const registerCard = document.getElementById('registerCard');

        if (type === 'login') {
            loginCard.style.display = 'block';
            registerCard.style.display = 'none';
            this.clearErrors();
        } else {
            loginCard.style.display = 'none';
            registerCard.style.display = 'block';
            this.clearErrors();
        }
    },

    // 设置登录表单
    setupLoginForm() {
        const form = document.getElementById('loginForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    },

    // 处理登录
    handleLogin() {
        // 检查是否被锁定
        if (this.lockUntil && new Date() < this.lockUntil) {
            const remaining = Math.ceil((this.lockUntil - new Date()) / 1000);
            this.showLoginError(`登录失败次数过多，请 ${remaining} 秒后重试`);
            return;
        }

        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;

        if (!username || !password) {
            this.showLoginError('请输入用户名和密码');
            return;
        }

        try {
            const user = DataStore.validateLogin(username, password);
            DataStore.createSession(user, rememberMe);

            // 重置失败次数
            this.failedAttempts = 0;
            this.lockUntil = null;

            Utils.showToast(`欢迎回来，${user.username}！`);
            this.showApp();

            // 重新初始化应用
            if (typeof App !== 'undefined' && App.init) {
                App.init();
            }
        } catch (error) {
            this.failedAttempts++;

            // 5次失败后锁定15分钟
            if (this.failedAttempts >= 5) {
                this.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
                this.showLoginError(`登录失败次数过多，请 15 分钟后重试`);
            } else {
                this.showLoginError(`${error.message}（${5 - this.failedAttempts} 次机会）`);
            }
        }
    },

    // 设置注册表单
    setupRegisterForm() {
        const form = document.getElementById('registerForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }
    },

    // 设置用户名检查
    setupUsernameCheck() {
        const input = document.getElementById('regUsername');
        if (input) {
            input.addEventListener('blur', () => {
                this.checkUsernameAvailability();
            });
            input.addEventListener('input', () => {
                this.clearUsernameHint();
            });
        }
    },

    // 检查用户名可用性
    checkUsernameAvailability() {
        const username = document.getElementById('regUsername').value.trim();
        const hint = document.getElementById('usernameHint');

        if (!username) {
            this.clearUsernameHint();
            return;
        }

        // 检查格式
        const usernameRegex = /^[一-龥a-zA-Z0-9_]{3,20}$/;
        if (!usernameRegex.test(username)) {
            hint.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> 用户名格式不正确';
            hint.className = 'input-hint error';
            return;
        }

        // 检查是否已存在
        if (!DataStore.isUsernameAvailable(username)) {
            hint.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> 用户名已被占用';
            hint.className = 'input-hint error';
            return;
        }

        hint.innerHTML = '<i class="fa-solid fa-circle-check"></i> 用户名可用';
        hint.className = 'input-hint success';
    },

    clearUsernameHint() {
        const hint = document.getElementById('usernameHint');
        if (hint) {
            hint.innerHTML = '';
            hint.className = 'input-hint';
        }
    },

    // 处理注册
    handleRegister() {
        const username = document.getElementById('regUsername').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const hint = document.getElementById('usernameHint');

        // 检查用户名
        const usernameRegex = /^[一-龥a-zA-Z0-9_]{3,20}$/;
        if (!usernameRegex.test(username)) {
            this.showRegisterError('用户名格式不正确，请使用 3-20 位中英文、数字或下划线');
            return;
        }

        if (!DataStore.isUsernameAvailable(username)) {
            this.showRegisterError('用户名已被占用，请换一个');
            return;
        }

        // 检查密码
        if (password.length < 6) {
            this.showRegisterError('密码至少需要 6 位字符');
            return;
        }

        // 弱密码检查
        const weakPasswords = ['123456', 'password', '111111', '123123', 'qwerty'];
        if (weakPasswords.includes(password)) {
            this.showRegisterError('密码太简单，请使用更复杂的密码');
            return;
        }

        // 检查确认密码
        if (password !== confirmPassword) {
            this.showRegisterError('两次输入的密码不一致');
            return;
        }

        try {
            const user = DataStore.registerUser(username, password);
            DataStore.createSession(user, true);

            Utils.showToast(`注册成功，欢迎 ${user.username}！`);
            this.showApp();

            // 重新初始化应用
            if (typeof App !== 'undefined' && App.init) {
                App.init();
            }
        } catch (error) {
            this.showRegisterError(error.message);
        }
    },

    // 设置退出登录
    setupLogout() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.handleLogout();
            });
        }
    },

    // 处理退出登录
    handleLogout() {
        Utils.showModal(
            '退出登录',
            '确定要退出登录吗？',
            {
                confirmText: '退出',
                onConfirm: () => {
                    DataStore.clearSession();
                    Utils.showToast('已退出登录，下次见！');
                    this.showAuthPage();

                    // 清除表单
                    this.clearLoginForm();
                    this.clearRegisterForm();
                    this.switchAuthTab('login');
                }
            }
        );
    },

    // 显示登录错误
    showLoginError(message) {
        const errorEl = document.getElementById('loginError');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        }
    },

    // 显示注册错误
    showRegisterError(message) {
        const errorEl = document.getElementById('registerError');
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        }
    },

    // 清除错误信息
    clearErrors() {
        const loginError = document.getElementById('loginError');
        const registerError = document.getElementById('registerError');
        if (loginError) loginError.style.display = 'none';
        if (registerError) registerError.style.display = 'none';
    },

    // 清除登录表单
    clearLoginForm() {
        const form = document.getElementById('loginForm');
        if (form) form.reset();
        this.clearErrors();
    },

    // 清除注册表单
    clearRegisterForm() {
        const form = document.getElementById('registerForm');
        if (form) form.reset();
        this.clearErrors();
        this.clearUsernameHint();
    },

    // 切换密码显示/隐藏
    togglePassword(inputId) {
        const input = document.getElementById(inputId);
        const button = input?.parentElement?.querySelector('.password-toggle');
        const icon = button?.querySelector('i');

        if (input.type === 'password') {
            input.type = 'text';
            if (icon) icon.className = 'fa-solid fa-eye-slash';
        } else {
            input.type = 'password';
            if (icon) icon.className = 'fa-solid fa-eye';
        }
    }
};

// 页面加载后初始化认证模块
document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
});