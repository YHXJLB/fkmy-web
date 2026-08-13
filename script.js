// 服务器配置
const SERVER_CONFIG = {
    international: {
        ip: 'x17.ungc.com.cn',
        port: 13025,
        startTime: new Date('2025-11-23T16:54:04')
    },
    netease: {
        serverCode: '64092797',
        startTime: new Date('2025-01-04T15:16:00')
    }
};

// 测试函数
window.testClick = function() {
    console.log('测试函数被调用');
    alert('测试成功！按钮可以点击');
};

// 测试模态框函数
window.testModal = function() {
    console.log('测试模态框函数被调用');
    const modal = document.getElementById('player-modal');
    if (modal) {
        modal.classList.add('active');
        console.log('模态框已打开');
    } else {
        alert('未找到模态框');
    }
};

// 计算运行时间
window.calculateUptime = function(startDate) {
    const now = new Date();
    const diff = now - startDate;
    
    const seconds = Math.floor(diff / 1000) % 60;
    const minutes = Math.floor(diff / (1000 * 60)) % 60;
    const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    return `${days}天 ${hours}小时 ${minutes}分 ${seconds}秒`;
}

// 更新运行时间显示
function updateUptimeDisplays() {
    const internationalUptime = document.getElementById('international-uptime');
    const neteaseUptime = document.getElementById('netease-uptime');
    
    if (internationalUptime) {
        internationalUptime.textContent = calculateUptime(SERVER_CONFIG.international.startTime);
    }
    
    if (neteaseUptime) {
        neteaseUptime.textContent = calculateUptime(SERVER_CONFIG.netease.startTime);
    }
}

// 从MOTD解析在线人数
window.fetchServerStatus = async function(ip, port) {
    try {
        // 使用 mcstatus.io API（mcsrvstat.us 可能无法连接到该服务器）
        const response = await fetch(`https://api.mcstatus.io/v2/status/java/${ip}:${port}`);
        const data = await response.json();

        if (data.online) {
            return {
                online: true,
                players: data.players,
                version: data.version,
                motd: data.motd,
                hostname: data.host,
                debug: data
            };
        } else {
            return {
                online: false,
                error: '服务器离线'
            };
        }
    } catch (error) {
        console.error('获取服务器状态失败:', error);
        return {
            online: false,
            error: '查询失败'
        };
    }
}

// 更新国际服在线人数
window.updateOnlinePlayerCount = async function() {
    const playerCountElement = document.getElementById('international-players');
    
    const status = await fetchServerStatus(SERVER_CONFIG.international.ip, SERVER_CONFIG.international.port);
    
    if (status.online) {
        playerCountElement.textContent = `${status.players.online}/${status.players.max} 人在线`;
        playerCountElement.style.color = '#27ae60';
    } else {
        playerCountElement.textContent = status.error || '离线';
        playerCountElement.style.color = '#e74c3c';
    }
}

// 查询在线玩家详情
window.checkOnlinePlayers = async function() {
    console.log('checkOnlinePlayers 函数被调用');
    const modal = document.getElementById('player-modal');
    const modalBody = document.getElementById('player-list');

    if (!modal || !modalBody) {
        console.error('未找到模态框元素');
        alert('未找到模态框元素，请刷新页面重试');
        return;
    }

    modal.classList.add('active');
    modal.querySelector('.modal-header h3').innerHTML = '<i class="fas fa-users"></i> 国际服在线玩家';

    modalBody.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>正在查询在线玩家...</p>
        </div>
    `;

    const status = await fetchServerStatus(SERVER_CONFIG.international.ip, SERVER_CONFIG.international.port);

    if (status.online) {
        let playersList = [];

        if (status.players && status.players.list && Array.isArray(status.players.list)) {
            playersList = status.players.list;
        }

        let html = `
            <div class="player-count-display">
                <div class="count">${status.players.online}</div>
                <div class="label">当前在线玩家</div>
            </div>
        `;

        if (playersList.length > 0) {
            html += '<div class="player-list-container">';

            playersList.forEach((player, index) => {
                const playerName = player.name_clean || player.name_raw || '未知玩家';
                const isBedrock = playerName.toLowerCase().startsWith('be');
                const versionClass = isBedrock ? 'bedrock-version' : 'java-version';
                const versionText = isBedrock ? '基岩版' : 'Java版';
                const itemClass = isBedrock ? 'bedrock' : 'java';

                html += `
                    <div class="player-item ${itemClass}" style="animation-delay: ${index * 0.1}s">
                        <span class="player-name">${playerName}</span>
                        <span class="player-version ${versionClass}">${versionText}</span>
                    </div>
                `;
            });

            html += '</div>';
        } else {
            html += `
                <div class="error-message">
                    <i class="fas fa-user-slash"></i>
                    <p>当前没有在线玩家，或者服务器未公开玩家列表</p>
                </div>
            `;
        }

        modalBody.innerHTML = html;
    } else {
        modalBody.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${status.error || '服务器离线，无法查询玩家列表'}</p>
            </div>
        `;
    }
}


// 关闭模态框
window.closeModal = function() {
    const modal = document.getElementById('player-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// ESC键关闭模态框
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM已加载完成');

    // 汉堡菜单功能
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    const menuOverlay = document.getElementById('menu-overlay');

    if (menuToggle && navLinks && menuOverlay) {
        // 打开/关闭菜单
        menuToggle.addEventListener('click', function() {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
            menuOverlay.classList.toggle('active');
            document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
        });

        // 点击遮罩层关闭菜单
        menuOverlay.addEventListener('click', function() {
            menuToggle.classList.remove('active');
            navLinks.classList.remove('active');
            menuOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });

        // 点击导航链接后关闭菜单
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
                menuOverlay.classList.remove('active');
                document.body.style.overflow = '';
            });
        });

        // ESC键关闭菜单
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
                menuOverlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // 下载中心标签切换功能
    const tabButtons = document.querySelectorAll('.tab-btn');
    const downloadContents = document.querySelectorAll('.download-content');

    if (tabButtons.length > 0 && downloadContents.length > 0) {
        tabButtons.forEach(button => {
            button.addEventListener('click', function() {
                const targetTab = this.getAttribute('data-tab');

                // 移除所有激活状态
                tabButtons.forEach(btn => btn.classList.remove('active'));
                downloadContents.forEach(content => content.classList.remove('active'));

                // 激活当前标签和内容
                this.classList.add('active');
                const targetContent = document.getElementById(targetTab);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });
    }

    // 友情链接搜索功能
    const linkSearchInput = document.getElementById('link-search');
    const linkCards = document.querySelectorAll('.link-card');
    const noResults = document.getElementById('no-results');

    if (linkSearchInput && linkCards.length > 0) {
        linkSearchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase().trim();
            let visibleCount = 0;

            linkCards.forEach(card => {
                const name = card.getAttribute('data-name') || '';
                const description = card.getAttribute('data-description') || '';
                const searchContent = (name + ' ' + description).toLowerCase();

                if (searchContent.includes(searchTerm) || searchTerm === '') {
                    card.style.display = 'flex';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });

            // 显示/隐藏无结果提示
            if (visibleCount === 0 && searchTerm !== '') {
                noResults.style.display = 'block';
            } else {
                noResults.style.display = 'none';
            }
        });
    }

    // 检查关键元素是否存在
    const modal = document.getElementById('player-modal');
    const modalBody = document.getElementById('player-list');
    const checkBtn = document.getElementById('check-online-btn');

    console.log('模态框元素:', modal);
    console.log('模态框内容:', modalBody);
    console.log('查询按钮:', checkBtn);

    // 为查询按钮添加事件监听器
    if (checkBtn) {
        console.log('查询按钮已找到，添加事件监听器');
        checkBtn.addEventListener('click', function(e) {
            console.log('查询按钮被点击');
            e.preventDefault();
            e.stopPropagation();
            window.checkOnlinePlayers();
        }, { passive: false });
    } else {
        console.error('未找到查询按钮');
    }

    // 点击模态框外部关闭
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal();
            }
        });
    }

    // 立即更新运行时间
    updateUptimeDisplays();

    // 每秒更新运行时间
    setInterval(updateUptimeDisplays, 1000);

    // 更新在线人数
    updateOnlinePlayerCount();

    // 每30秒更新一次在线人数
    setInterval(updateOnlinePlayerCount, 30000);

    // 滚动动画观察器
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, observerOptions);

    // 初始化所有板块的动画
    document.querySelectorAll('.glass-section').forEach((section, index) => {
        section.style.opacity = '0';
        section.style.animationPlayState = 'paused';
        observer.observe(section);
    });

    // 平滑滚动到锚点
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 导航栏滚动效果
    let lastScroll = 0;
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        const currentScroll = window.pageYOffset;

        if (currentScroll > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.85)';
            navbar.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.1)';
        }

        lastScroll = currentScroll;
    });

    // 添加动画效果
    const observerOptions2 = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer2 = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions2);

    document.querySelectorAll('.glass-section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer2.observe(section);
    });
});
