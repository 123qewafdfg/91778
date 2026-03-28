//stuff that loads after the DOM
window.onload = function() {

	// 0.3秒后隐藏加载动画
	setTimeout(function() {
		var loadingScreen = document.getElementById('loadingScreen');
		if (loadingScreen) {
			loadingScreen.classList.add('hidden');
		}
	}, 300);

//resizes main box so it fits within the window
	function textHeight(){
		var	fullHeight = document.documentElement.clientHeight,
			offsetHeight = 320;
		
		// Adjust offset for mobile devices
		if (window.innerWidth <= 768) {
			offsetHeight = 380; // More space for mobile layout
		}
		
		mainBox.style.height = Math.max(300, fullHeight - offsetHeight) + 'px';
		if (mainBoxDecode) {
			mainBoxDecode.style.height = Math.max(300, fullHeight - offsetHeight) + 'px';
		}
	}

	textHeight();
	updateContainerStyles();
	updateDecodeContainerStyles();

//fixes after inline styles were moved to css file
	// showKey.src = eyeImg;
	// if (showKeyDecode) {
	// 	showKeyDecode.src = eyeImg;
	// }

//event listeners for buttons etc.
	window.addEventListener('resize',function(){
		textHeight();
		// Force reflow for responsive layout
		setTimeout(function(){
			textHeight();
		}, 100);
	});
	
	// Handle orientation change for mobile devices
	window.addEventListener('orientationchange', function(){
		setTimeout(function(){
			textHeight();
		}, 100);
	});

	mainFile.addEventListener('change', loadFileAsURL);
	mainFile.addEventListener('click', function(){this.value = '';});

	imgFile.addEventListener('change', loadImage);
	imgFile.addEventListener('click', function(){this.value = '';});

	imageFile.addEventListener('change', importImage);
	imageFile.addEventListener('click', function(){this.value = '';});

	// Decode screen elements
	if (imageFileDecode) {
		imageFileDecode.addEventListener('change', importImageDecode);
		imageFileDecode.addEventListener('click', function(){this.value = '';});
	}

	// 嵌入方式选择器变化时保存
	encodeModeSelect.addEventListener('change', function() {
		localStorage.setItem('encodeMode', encodeModeSelect.value);
	});
	
	// 新的开始按钮事件监听器
	startEncodeBtn.addEventListener('click', function() {
		var mode = encodeModeSelect.value;
		// 保存当前选择的嵌入方式
		localStorage.setItem('encodeMode', mode);
		if (mode === 'png' || mode === 'jpg') {
			// 调用 encode 函数，通过设置一个临时属性来传递模式
			encode.call({ id: mode === 'png' ? 'encodePNGBtn' : 'encodeJPGBtn' });
		} else if (mode === 'tail') {
			appendToFileTail();
		}
	});

    decodeBtn.addEventListener('click', decode);

	clearBtn.addEventListener('click', function(){
		mainBox.innerHTML = ''; 
		imageListBox.innerHTML = ''; 
		binaryFilesForTail = []; // 清理二进制文件数据
		textForTail = ''; // 清理文本数据
		updateContainerStyles(); 
		disableDownload();
	});
	
	downloadBtn.addEventListener('click', downloadProcessedImage);

	if (clearBtnDecode) {
		clearBtnDecode.addEventListener('click', function(){
			mainBoxDecode.innerHTML = ''; 
			imageListBoxDecode.innerHTML = '';
			updateDecodeContainerStyles(); 
			disableDecodeDownload();
		});
	}
	
	// 下载按钮事件
	if (downloadBtnDecode) {
		downloadBtnDecode.addEventListener('click', openDownloadModal);
	}
	
	// 弹窗关闭按钮事件
	if (downloadModalClose) {
		downloadModalClose.addEventListener('click', closeDownloadModal);
	}
	
	// 点击弹窗外部关闭
	if (downloadModal) {
		downloadModal.addEventListener('click', function(e) {
			if (e.target === downloadModal) {
				closeDownloadModal();
			}
		});
	}
	
	// 下载所有文件按钮事件
	if (document.getElementById('downloadAllFilesBtn')) {
		document.getElementById('downloadAllFilesBtn').addEventListener('click', downloadAllFiles);
	}
	
	// 下载文本按钮事件
	if (document.getElementById('downloadTextBtn')) {
		document.getElementById('downloadTextBtn').addEventListener('click', downloadText);
	}
	
	// 打包下载按钮事件
	if (packageDownloadBtn) {
		packageDownloadBtn.addEventListener('click', packageDownload);
	}



//	showPwdMode.addEventListener('click', showPwd);
	// showKey.addEventListener('click', showPwd);

	// if (showKeyDecode) {
	// 	showKeyDecode.addEventListener('click', showPwdDecode);
	// }


	
	// 链接自动识别和转换函数
	function linkifyText(text, isDecodeScreen = false) {
		// 更强大的URL匹配正则表达式，能识别被各种字符包裹的URL
		// 支持：[url], (url), {url}, <url>, "url", 'url', ·url, ·url·, +url+ 等
		const urlRegex = /(?:^|[\s\(\[\{\<\'\"\·\+\-\*\=\_\`\~])(https?:\/\/[^\s\)\]\}\>\'\\"\·\+\-\*\=\_\`\~]+)(?:$|[\s\)\]\}\>\'\\"\·\+\-\*\=\_\`\~])/gi;
		
		// 替换文本中的URL为链接
		let result = text;
		let match;
		let lastIndex = 0;
		let newText = '';
		const matches = [];
		
		// 先收集所有匹配，避免正则表达式在替换过程中的问题
		urlRegex.lastIndex = 0;
		while ((match = urlRegex.exec(text)) !== null) {
			matches.push({
				index: match.index,
				fullLength: match[0].length,
				url: match[1],
				prefixLength: match[0].indexOf(match[1]),
				suffixLength: match[0].length - match[0].indexOf(match[1]) - match[1].length
			});
		}
		
		// 处理匹配，构建新文本
		for (let i = 0; i < matches.length; i++) {
			const currentMatch = matches[i];
			// 添加匹配前的文本
			newText += text.substring(lastIndex, currentMatch.index);
			
			// 添加前缀字符
			if (currentMatch.prefixLength > 0) {
				newText += text.substring(currentMatch.index, currentMatch.index + currentMatch.prefixLength);
			}
			
			// 添加链接 - 嵌入页面不添加 target="_blank"，提取页面添加
			if (isDecodeScreen) {
				newText += `<a href="${currentMatch.url}" target="_blank">${currentMatch.url}</a>`;
			} else {
				newText += `<a href="${currentMatch.url}">${currentMatch.url}</a>`;
			}
			
			// 添加后缀字符
			if (currentMatch.suffixLength > 0) {
				newText += text.substring(
					currentMatch.index + currentMatch.prefixLength + currentMatch.url.length,
					currentMatch.index + currentMatch.fullLength
				);
			}
			
			lastIndex = currentMatch.index + currentMatch.fullLength;
		}
		
		// 添加剩余的文本
		newText += text.substring(lastIndex);
		
		return newText;
	}
	
	// 阻止嵌入页面链接跳转的函数
	function preventEncodeLinksNavigation(container) {
		var links = container.querySelectorAll('a');
		links.forEach(function(link) {
			// 移除之前可能存在的事件监听器
			link.removeEventListener('click', preventLinkClick);
			// 添加新的事件监听器
			link.addEventListener('click', preventLinkClick);
		});
	}
	
	// 阻止链接点击的回调函数
	function preventLinkClick(e) {
		e.preventDefault();
		e.stopPropagation();
		return false;
	}
	
	// 处理输入事件，在用户输入完成后自动转换链接
	function handleInput() {
		// 更新容量
		if(preview.src.slice(0,4) == 'data' && (!isEncodingInProgress && Date.now() >= encodingCompleteCooldown)) {
			updateCapacity();
		}
	}
	
	// 防抖函数，用于输入事件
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
	
	// 处理输入事件的防抖版本
	const debouncedHandleInput = debounce(handleInput, 500);
	
	// 处理粘贴事件，自动转换链接
	function handlePaste(event) {
		// 阻止默认粘贴行为
		event.preventDefault();
		
		// 获取粘贴的文本
		const pastedText = (event.clipboardData || window.clipboardData).getData('text');
		
		// 转换链接 - 嵌入页面，不添加 target="_blank"
		const linkedText = linkifyText(pastedText, false);
		
		// 插入处理后的内容
		document.execCommand('insertHTML', false, linkedText);
		
		// 确保新插入的链接是不可编辑的
		makeLinksNonEditable(mainBox);
		
		// 阻止嵌入页面的链接跳转
		preventEncodeLinksNavigation(mainBox);
		
		// 更新容量
		if(preview.src.slice(0,4) == 'data' && (!isEncodingInProgress && Date.now() >= encodingCompleteCooldown)) {
			updateCapacity();
		}
	}
	
	// 使用防抖和更高效的事件监听
	mainBox.addEventListener('paste', handlePaste);
	
	// 使用 MutationObserver 替代 DOMSubtreeModified（性能更优）
	var imageListObserver = new MutationObserver(function(mutations) {
		if(preview.src.slice(0,4) == 'data' && (!isEncodingInProgress && Date.now() >= encodingCompleteCooldown)) {
			updateCapacity();
		}
	});
	
	// 配置观察器：只观察子节点变化
	imageListObserver.observe(imageListBox, {
		childList: true,
		subtree: false
	});
	
	// 监听 mainBox 的 input 事件
	mainBox.addEventListener('input', debouncedHandleInput);

	// 富文本编辑功能已移除，仅保留图片和文件导入
	

	
	// Navigation bar events
	navEncode.addEventListener('click', function() {
		navEncode.classList.add('active');
		navDecode.classList.remove('active');
		encodeScr.style.display = 'block';
		decodeScr.style.display = 'none';
		// 保存导航栏状态到 localStorage
		localStorage.setItem('navBarActive', 'encode');
	});
	
	navDecode.addEventListener('click', function() {
		navDecode.classList.add('active');
		navEncode.classList.remove('active');
		decodeScr.style.display = 'block';
		encodeScr.style.display = 'none';
		// 保存导航栏状态到 localStorage
		localStorage.setItem('navBarActive', 'decode');
	});
	
	// 从 localStorage 恢复导航栏状态
	function restoreNavBarState() {
		const activeNav = localStorage.getItem('navBarActive');
		if (activeNav === 'decode') {
			navDecode.classList.add('active');
			navEncode.classList.remove('active');
			decodeScr.style.display = 'block';
			encodeScr.style.display = 'none';
		} else {
			// 默认显示嵌入页面
			navEncode.classList.add('active');
			navDecode.classList.remove('active');
			encodeScr.style.display = 'block';
			decodeScr.style.display = 'none';
		}
	}
	
	// 从 localStorage 恢复嵌入方式
	function restoreEncodeMode() {
		const savedMode = localStorage.getItem('encodeMode');
		if (savedMode) {
			encodeModeSelect.value = savedMode;
		}
	}
	
	// 调用恢复函数
	restoreNavBarState();
	restoreEncodeMode();
	
	// 提取页面链接点击事件处理
	function setupDecodeLinksClickable() {
		if (mainBoxDecode) {
			mainBoxDecode.addEventListener('click', function(e) {
				var target = e.target;
				// 检查点击的是否是链接
				if (target.tagName === 'A' && target.getAttribute('href')) {
					e.preventDefault();
					e.stopPropagation();
					var href = target.getAttribute('href');
					// 如果是 data URL（下载链接），直接触发下载
					if (href.startsWith('data:')) {
						var downloadName = target.getAttribute('download') || 'download';
						var link = document.createElement('a');
						link.href = href;
						link.download = downloadName;
						document.body.appendChild(link);
						link.click();
						document.body.removeChild(link);
					} else if (href.startsWith('http://') || href.startsWith('https://')) {
						// 如果是普通 URL，在新窗口打开
						window.open(href, '_blank');
					}
				}
			});
		}
	}
	
	// 初始化链接点击功能
	setupDecodeLinksClickable();
	
	// 链接整体处理功能
	function setupLinkAsWhole() {
		// 处理嵌入页面的链接
		if (mainBox) {
			setupLinkContainer(mainBox);
		}
		// 处理提取页面的链接
		if (mainBoxDecode) {
			setupLinkContainer(mainBoxDecode);
		}
	}
	
	// 设置链接容器的事件监听 - 简化版，支持链接换行编辑
	function setupLinkContainer(container) {
		// 监听键盘事件，处理删除
		container.addEventListener('keydown', function(e) {
			// 处理删除键和退格键
			if (e.key === 'Delete' || e.key === 'Backspace') {
				var selection = window.getSelection();
				if (selection.rangeCount > 0) {
					var range = selection.getRangeAt(0);
					
					// 只在选中内容完全在链接内部时才删除链接
					var link = null;
					
					// 检查光标/选择是否完全在链接内部
					function isCursorInsideLink(testLink, testRange) {
						try {
							var linkRange = document.createRange();
							linkRange.selectNodeContents(testLink);
							
							// 检查范围是否在链接范围内
							var startInLink = testRange.comparePoint(testRange.startContainer, testRange.startOffset, testLink) <= 0;
							var endInLink = testRange.comparePoint(testRange.endContainer, testRange.endOffset, testLink) >= 0;
							
							return startInLink && endInLink;
						} catch (err) {
							return false;
						}
					}
					
					// 方法1：从祖先找（最准确）
					var ancestor = range.commonAncestorContainer;
					if (ancestor.nodeType === 1) {
						link = ancestor.closest('a');
					} else if (ancestor.parentElement) {
						link = ancestor.parentElement.closest('a');
					}
					
					// 方法2：检查起始位置是否在链接内
					if (!link && range.startContainer) {
						if (range.startContainer.nodeType === 1) {
							link = range.startContainer.closest('a');
						} else if (range.startContainer.parentElement) {
							link = range.startContainer.parentElement.closest('a');
						}
					}
					
					// 方法3：检查结束位置是否在链接内
					if (!link && range.endContainer) {
						if (range.endContainer.nodeType === 1) {
							link = range.endContainer.closest('a');
						} else if (range.endContainer.parentElement) {
							link = range.endContainer.parentElement.closest('a');
						}
					}
					
					// 只有当我们确实找到了链接，并且光标/选择在链接内时，才执行整体删除
					if (link) {
						// 验证光标/选择确实在链接内部
						var isInside = false;
						try {
							var linkRange = document.createRange();
							linkRange.selectNodeContents(link);
							
							// 使用更简单的检查：看起始或结束容器是否是链接的子节点
							var startNode = range.startContainer;
							var endNode = range.endContainer;
							
							isInside = link.contains(startNode) || link.contains(endNode);
						} catch (err) {
							isInside = false;
						}
						
						if (isInside) {
							// 找到了链接，并且光标在链接内，整体删除
							e.preventDefault();
							link.remove();
							return;
						}
					}
				}
			}
		});
		
		// 监听点击，点击链接时选中整个链接
		container.addEventListener('click', function(e) {
			var target = e.target;
			var link = target.closest ? target.closest('a') : (target.parentElement ? target.parentElement.closest('a') : null);
			
			if (link && window.getSelection().isCollapsed) {
				// 只有在没有选中文本时才选中整个链接
				var selection = window.getSelection();
				var range = document.createRange();
				range.selectNodeContents(link);
				selection.removeAllRanges();
				selection.addRange(range);
			}
		});
	}
	
	// 初始化链接整体功能
	setupLinkAsWhole();
}

// Additional functions for decode screen
function importImageDecode() {
	var file = imageFileDecode.files[0];
	if (!file) return;
	var reader = new FileReader();
	reader.onload = function(e) {
		document.getElementById('previewContainerDecode').style.display = 'block';
		previewDecode.src = e.target.result;
		document.getElementById('previewFilenameDecode').textContent = file.name;
		imageMsgDecode.textContent = '';
		
		// 显示图像详细信息
		previewDecode.onload = function() {
			updateImageDetails(previewDecode, file, 'imageDetailsDecode');
		}
	};
	reader.readAsDataURL(file);
}

function showPwdDecode() {
	if (imagePwdDecode.type === 'password') {
		imagePwdDecode.type = 'text';
		showKeyDecode.src = eyeImg.replace('eye', 'eye-off');
	} else {
		imagePwdDecode.type = 'password';
		showKeyDecode.src = eyeImg;
	}
}