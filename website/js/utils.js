const Utils = {
    formatMoney(amount, currency = '¥') {
        return `${currency}${parseFloat(amount || 0).toFixed(2)}`;
    },

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();
        const isYesterday = new Date(now - 86400000).toDateString() === date.toDateString();

        if (isToday) return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        if (isYesterday) return `昨天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;

        return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    },

    formatShortDate(dateString) {
        const date = new Date(dateString);
        return `${date.getMonth() + 1}月${date.getDate()}日`;
    },

    formatMonth(date) {
        return `${date.getFullYear()}年${date.getMonth() + 1}月`;
    },

    getMonthString(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    },

    getCurrentMonthString() {
        return this.getMonthString(new Date());
    },

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toastMessage');
        const icon = toast.querySelector('i');

        toastMessage.textContent = message;
        icon.className = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
        icon.style.color = type === 'success' ? 'var(--income)' : 'var(--expense)';

        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },

    showModal(title, body, { showCancel = true, confirmText = '确认', cancelText = '取消', onConfirm = null, onCancel = null } = {}) {
        const modal = document.getElementById('modal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        const modalFooter = document.getElementById('modalFooter');
        const modalConfirm = document.getElementById('modalConfirm');
        const modalCancel = document.getElementById('modalCancel');
        const modalClose = document.getElementById('modalClose');

        modalTitle.textContent = title;
        modalBody.innerHTML = body;
        modalConfirm.textContent = confirmText;
        modalCancel.textContent = cancelText;

        if (!showCancel) {
            modalCancel.style.display = 'none';
        } else {
            modalCancel.style.display = 'inline-flex';
        }

        modal.classList.add('show');

        const closeModal = () => {
            modal.classList.remove('show');
            modalConfirm.onclick = null;
            modalCancel.onclick = null;
            modalClose.onclick = null;
        };

        modalConfirm.onclick = () => {
            closeModal();
            if (onConfirm) onConfirm();
        };

        modalCancel.onclick = () => {
            closeModal();
            if (onCancel) onCancel();
        };

        modalClose.onclick = closeModal;

        modal.onclick = (e) => {
            if (e.target === modal) closeModal();
        };
    },

    generateId(prefix = 'id') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // CSV 解析
    parseCSV(csvText) {
        const lines = csvText.trim().split('\n');
        if (lines.length < 2) return [];

        const headers = this.parseCSVLine(lines[0]);
        const results = [];

        for (let i = 1; i < lines.length; i++) {
            const values = this.parseCSVLine(lines[i]);
            const row = {};
            headers.forEach((header, index) => {
                row[header.trim()] = values[index] ? values[index].trim() : '';
            });
            results.push(row);
        }

        return results;
    },

    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current);
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current);
        return result;
    },

    // 导出 CSV
    downloadCSV(content, filename) {
        const blob = new Blob(['﻿' + content], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        URL.revokeObjectURL(link.href);
    },

    // 导出 JSON
    downloadJSON(content, filename) {
        const blob = new Blob([content], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        URL.revokeObjectURL(link.href);
    }
};
