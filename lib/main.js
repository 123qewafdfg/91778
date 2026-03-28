// 动态调整容器样式，确保完美衔接
function updateContainerStyles() {
	var hasImages = imageListBox.innerHTML.trim() !== '';
	
	if(hasImages) {
		// 有图片/文件列表
		toolBar1.style.borderBottomLeftRadius = '0';
		toolBar1.style.borderBottomRightRadius = '0';
		toolBar1.style.borderBottom = 'none';
		
		imageListBox.style.borderTop = 'none';
		imageListBox.style.borderBottom = 'none';
		imageListBox.style.borderLeft = '2px solid #4CAF50';
		imageListBox.style.borderRight = '2px solid #4CAF50';
		
		mainBox.style.borderTopLeftRadius = '0';
		mainBox.style.borderTopRightRadius = '0';
		mainBox.style.borderTop = 'none';
	} else {
		// 没有图片/文件列表
		toolBar1.style.borderBottomLeftRadius = '0';
		toolBar1.style.borderBottomRightRadius = '0';
		toolBar1.style.borderBottom = 'none';
		
		mainBox.style.borderTopLeftRadius = '0';
		mainBox.style.borderTopRightRadius = '0';
		mainBox.style.borderTop = 'none';
	}
}

// 动态调整提取页面容器样式
function updateDecodeContainerStyles() {
	var hasImages = imageListBoxDecode.innerHTML.trim() !== '';
	
	if(hasImages) {
		// 有图片/文件列表
		imageListBoxDecode.style.borderTop = '2px solid #4CAF50';
		imageListBoxDecode.style.borderBottom = 'none';
		imageListBoxDecode.style.borderLeft = '2px solid #4CAF50';
		imageListBoxDecode.style.borderRight = '2px solid #4CAF50';
		imageListBoxDecode.style.borderTopLeftRadius = '15px';
		imageListBoxDecode.style.borderTopRightRadius = '15px';
		
		mainBoxDecode.style.borderTopLeftRadius = '0';
		mainBoxDecode.style.borderTopRightRadius = '0';
		mainBoxDecode.style.borderTop = 'none';
	} else {
		// 没有图片/文件列表
		imageListBoxDecode.style.border = '2px solid #4CAF50';
		imageListBoxDecode.style.borderRadius = '15px';
		
		mainBoxDecode.style.borderTopLeftRadius = '15px';
		mainBoxDecode.style.borderTopRightRadius = '15px';
		mainBoxDecode.style.borderTop = '2px solid #4CAF50';
	}
}

//to load a file into the main box - 支持多个文件
function loadFileAsURL(){
	var files = mainFile.files;
	if(!files || files.length === 0) return;
	
	// 处理所有选中的文件
	for(var f = 0; f < files.length; f++) {
		(function(fileToLoad) {
			var fileReader = new FileReader();
			fileReader.onload = function(fileLoadedEvent){
				var fileName = fileToLoad.name,
					URLFromFileLoaded = fileLoadedEvent.target.result;

				if(fileToLoad.type.slice(0,4) == "text"){
					if(URLFromFileLoaded.slice(0,2) == '==' && URLFromFileLoaded.slice(-2) == '=='){
						mainBox.innerHTML += decryptSanitizer('<a download="' + fileName + '" href="data:,' + URLFromFileLoaded + '">' + fileName + '</a>')	//filter before adding to the DOM
					}else{
						mainBox.innerHTML += DOMPurify.sanitize('<br>' + URLFromFileLoaded.replace(/  /g,' &nbsp;'))
					}
				}else{
					imageListBox.innerHTML += decryptSanitizer('<div class="file-list-item"><a download="' + fileName + '" href="' + URLFromFileLoaded.replace(/=+$/,'') + '"><span class="file-icon">📄</span> ' + fileName + '</a></div>')
				}
				updateContainerStyles();
			};
			
			if(fileToLoad.type.slice(0,4) == "text"){
				fileReader.readAsText(fileToLoad, "UTF-8");
			}else{
				fileReader.readAsDataURL(fileToLoad, "UTF-8");
			}
			
			// 同时读取为二进制数据，用于新的文件尾追加功能
			var binaryReader = new FileReader();
			binaryReader.onload = function(e) {
				binaryFilesForTail.push({
					name: fileToLoad.name,
					type: fileToLoad.type,
					data: e.target.result
				});
			};
			binaryReader.readAsArrayBuffer(fileToLoad);
		})(files[f]);
	}
	
	// 更新消息
	imageMsg.textContent = '已加载 ' + files.length + ' 个文件';
	
	// 重置文件输入
	mainFile.type = '';
	mainFile.type = 'file';
}

//to load an image into the main box - 支持多个图片
function loadImage(){
	var files = imgFile.files;
	if(!files || files.length === 0) return;
	
	// 处理所有选中的图片
	for(var f = 0; f < files.length; f++) {
		(function(fileToLoad) {
			var fileReader = new FileReader();

			fileReader.onload = function(fileLoadedEvent){
				var URLFromFileLoaded = fileLoadedEvent.target.result;
				if(URLFromFileLoaded.slice(0,10) != 'data:image'){
					imageMsg.textContent = '文件 ' + fileToLoad.name + ' 不是可识别的图像类型';
					return;
				}
				imageListBox.innerHTML += DOMPurify.sanitize('<div class="image-list-item"><img src="' + URLFromFileLoaded.replace(/=+$/,'') + '"><span class="image-filename">' + fileToLoad.name + '</span></div>');
				updateContainerStyles();
			};
			fileReader.readAsDataURL(fileToLoad, "UTF-8");
			
			// 同时读取为二进制数据，用于新的文件尾追加功能
			var binaryReader = new FileReader();
			binaryReader.onload = function(e) {
				binaryFilesForTail.push({
					name: fileToLoad.name,
					type: fileToLoad.type,
					data: e.target.result
				});
			};
			binaryReader.readAsArrayBuffer(fileToLoad);
		})(files[f]);
	}
	
	// 更新消息
	imageMsg.textContent = '已加载 ' + files.length + ' 张图片';
	
	// 重置文件输入
	imgFile.type = '';
	imgFile.type = 'file';
}

// load image for hiding text
var importImage = function(e) {
    var file = e.target.files[0];
    originalCoverFile = file; // 保存原始文件
    var reader = new FileReader();
    reader.onload = function(event) {
        originalCoverDataURL = event.target.result; // 保存原始 data URL
        // set the preview
        document.getElementById('previewContainer').style.display = 'block';
        document.getElementById('preview').src = event.target.result;
        document.getElementById('previewFilename').textContent = file.name;
        
        // 显示图像详细信息
        preview.onload = function() {
            updateCapacity();
            updateImageDetails(preview, file, 'imageDetails');
        }
    }
    reader.readAsDataURL(file);
}

// 更新图像详细信息
function updateImageDetails(imgElement, file, detailsElementId) {
    var detailsContainer = document.getElementById(detailsElementId);
    if (!detailsContainer) return;
    
    detailsContainer.innerHTML = '';
    
    // 获取文件扩展名
    var ext = file.name.split('.').pop().toUpperCase();
    
    // 获取文件大小（格式化）
    var fileSize = formatFileSize(file.size);
    
    // 获取图像尺寸
    var width = imgElement.naturalWidth;
    var height = imgElement.naturalHeight;
    
    // 计算PNG和JPG容量
    var pngBits = width * height * 3 - 270;
    var pngMB = (pngBits / (8 * 1024 * 1024)).toFixed(2);
    var jpgBits = Math.floor(pngBits / 20);
    var jpgMB = (jpgBits / (8 * 1024 * 1024)).toFixed(2);
    
    // 创建标签
    var tags = [
        { label: ext, icon: '' },
        { label: width + ' × ' + height, icon: '' },
        { label: fileSize, icon: '' }
    ];
    
    tags.forEach(function(tag) {
        var tagElement = document.createElement('span');
        tagElement.className = 'detail-tag';
        tagElement.textContent = tag.label;
        detailsContainer.appendChild(tagElement);
    });
}

// 格式化文件大小
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    var k = 1024;
    var sizes = ['Bytes', 'KB', 'MB', 'GB'];
    var i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 防抖机制变量
var updateCapacityTimeout = null;
var lastImageSrc = null;
var cachedPngBits = null;
var cachedJpgBits = null;
var isEncodingInProgress = false; // 标志位：是否正在进行编码操作
var encodingCompleteCooldown = 0; // 编码完成后的冷却时间（毫秒）

//show how much text can be hidden in the image - 优化版，带防抖和缓存
function updateCapacity(forceRecalculate = false){
	// 如果正在进行编码操作，或者在冷却时间内，直接跳过，完全避免卡顿
	if(isEncodingInProgress || Date.now() < encodingCompleteCooldown) {
		return;
	}

	// 防抖：清除之前的定时器
	if(updateCapacityTimeout) {
		clearTimeout(updateCapacityTimeout);
	}

	var combinedContent = getCombinedContent();
	var	textSize = b64EncodeUnicode(combinedContent).replace(/=+$/,'').length * 6;							//text size in bits

	// 显示处理中消息
	imageMsg.innerHTML = '<span class="blink">处理中</span>';
	
	// 防抖延迟执行
	updateCapacityTimeout = setTimeout(function(){
		// 再次检查编码状态
		if(isEncodingInProgress) {
			return;
		}
		
		try {
			// 检查是否需要重新计算图像容量
			var currentImageSrc = document.getElementById('preview').src;
			var needRecalculateImage = forceRecalculate || lastImageSrc !== currentImageSrc;
			
			var pngBits, jpgBits;
			
			if(needRecalculateImage || cachedPngBits === null) {
				//start measuring png capacity. Subtract 4 bits used to encode k, 48 for the end marker
				var shadowCanvas = document.createElement('canvas'),
					shadowCtx = shadowCanvas.getContext('2d', { willReadFrequently: true });
				shadowCanvas.style.display = 'none';

				shadowCanvas.width = preview.naturalWidth;
				shadowCanvas.height = preview.naturalHeight;
				shadowCtx.drawImage(preview, 0, 0, shadowCanvas.width, shadowCanvas.height);
				
				var imageData = shadowCtx.getImageData(0, 0, shadowCanvas.width, shadowCanvas.height),
					opaquePixels = 0;
				for(var i = 3; i < imageData.data.length; i += 4){				//look at alpha channel values
					if(imageData.data[i] == 255) opaquePixels++					//use pixels with full opacity only
				}
				pngBits = opaquePixels * 3 - 270;								//4 bits used to encode k, 48 for the end marker, 218 buffer for second message
				
				// 缓存结果
				cachedPngBits = pngBits;
				lastImageSrc = currentImageSrc;
				
				//now measure jpeg capacity
				if(document.getElementById('preview').src.slice(11,15) == 'jpeg'){					//true jpeg capacity calculation
					var lumaCoefficients = [],
						count = 0;
					jsSteg.getCoefficients(document.getElementById('preview').src, function(coefficients){
						var subSampling = 1;
						for(var index = 1; index <= 3; index++){						//first luma, then chroma channels, index 0 is always empty
							lumaCoefficients = coefficients[index];
							if(lumaCoefficients){
								if(index != 1) subSampling = Math.floor(coefficients[1].length / lumaCoefficients.length);
				 	 			for (var i = 0; i < lumaCoefficients.length; i++) {
									for (var j = 0; j < 64; j++) {
										if(lumaCoefficients[i][j] != 0) count += subSampling		//if subsampled, multiply the count since it won't be upon re-encoding
				   	 				}
								}
								if(index == 1) var firstCount = count
							}else{
								count += firstCount													//repeat count if the channel appears not to exist (bug in js-steg)
							}
						}
						jpgBits = Math.floor(count - 270);
						cachedJpgBits = jpgBits;
							
							// Convert bits to MB
							var pngMB = (pngBits / (8 * 1024 * 1024)).toFixed(2);
							var jpgMB = (jpgBits / (8 * 1024 * 1024)).toFixed(2);

							imageMsg.textContent = '此图像可以隐藏 ' + pngMB + 'MB 作为 PNG，' + jpgMB + 'MB 作为 JPG。框中包含 ' + textSize + ' 位（压缩前）'
					})
				}else{															//no jpeg, so estimate capacity for a normal image
					jpgBits = Math.floor(pngBits / 20);
					cachedJpgBits = jpgBits;
					
					// Convert bits to MB
					var pngMB = (pngBits / (8 * 1024 * 1024)).toFixed(2);
					var jpgMB = (jpgBits / (8 * 1024 * 1024)).toFixed(2);

					imageMsg.textContent = '此图像可以隐藏 ' + pngMB + 'MB 作为 PNG，至少 ' + jpgMB + 'MB 作为 JPG。框中包含 ' + textSize + ' 位（压缩前）'
				}
			} else {
				// 使用缓存的结果
				pngBits = cachedPngBits;
				jpgBits = cachedJpgBits;
				
				// Convert bits to MB
				var pngMB = (pngBits / (8 * 1024 * 1024)).toFixed(2);
				var jpgMB = (jpgBits / (8 * 1024 * 1024)).toFixed(2);

				imageMsg.textContent = '此图像可以隐藏 ' + pngMB + 'MB 作为 PNG，至少 ' + jpgMB + 'MB 作为 JPG。框中包含 ' + textSize + ' 位（压缩前）'
			}
		} catch(e) {
			console.error('updateCapacity error:', e);
			imageMsg.textContent = '计算容量时出错，但图像仍然可用';
		}
	}, 300); // 300ms 防抖延迟
}

var base64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

//UTF8 to base64 and back, from Mozilla Foundation
function b64EncodeUnicode(str) {
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function(match, p1) {
        return String.fromCharCode('0x' + p1);
    }));
}

function b64DecodeUnicode(str) {
    return decodeURIComponent(atob(str).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
}

//retrieves base64 string from binary array. No error checking
function fromBin(input){
	var length = input.length - (input.length % 6),
		output = new Array(length / 6),
		index = 0;
	
	for(var i = 0; i < length; i = i+6) {
		index = 0;
		for(var j = 0; j < 6; j++){
			index = 2 * index + input[i+j]
		}
		output[i / 6] = base64.charAt(index)
    }
	return output.join('')
}

//makes the binary equivalent (array) of a base64 string. No error checking
function toBin(input){
	var output = new Array(input.length * 6),
		code = 0,
		digit = 0,
		divider = 32;
	
    for(var i = 0; i < input.length; i++) {
		code = base64.indexOf(input.charAt(i));
		divider = 32;
		for(var j = 0; j < 5; j++){
			digit = code >= divider ? 1 : 0;
			code -= digit * divider;
			divider = divider / 2;
			output[6 * i + j] = digit
		}
		output[6 * i + 5] = code;
    }
	return output
}

// 获取合并内容（图片列表 + 文本框）
function getCombinedContent() {
	var imageContent = imageListBox.innerHTML.trim();
	var textContent = mainBox.innerHTML.trim();
	var combined = '';
	
	if(imageContent) {
		combined += '<div class="stego-image-section">' + imageContent + '</div>';
	}
	if(textContent) {
		combined += '<div class="stego-text-section">' + textContent + '</div>';
	}
	
	return combined;
}

// 存储处理后的图像数据
var processedImageData = null;
var processedImageFilename = 'stego-image.png';

// 存储提取的内容
var extractedContent = null;

// 存储原始封面文件和原始 data URL
var originalCoverFile = null;
var originalCoverDataURL = null;

// 存储二进制文件数据，用于文件尾追加（新功能）
var binaryFilesForTail = []; // 存储 {name, type, data: ArrayBuffer}
var textForTail = ''; // 存储纯文本内容

// 启用嵌入屏幕下载按钮
function enableDownload() {
    downloadBtn.disabled = false;
}

// 启用提取屏幕下载按钮
function enableDecodeDownload() {
    downloadBtnDecode.disabled = false;
}

// 禁用提取屏幕下载按钮
function disableDecodeDownload() {
    downloadBtnDecode.disabled = true;
    extractedContent = null;
}

// 禁用下载按钮
function disableDownload() {
    downloadBtn.disabled = true;
    processedImageData = null;
}

// 下载处理后的图像
function downloadProcessedImage() {
    if (!processedImageData) {
        imageMsg.textContent = '没有可下载的图像';
        return;
    }
    
    var link = document.createElement('a');
    link.href = processedImageData;
    link.download = processedImageFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 辅助函数：写入 4 字节无符号整数（小端序）
function writeUint32LE(uint8Array, offset, value) {
    uint8Array[offset] = value & 0xFF;
    uint8Array[offset + 1] = (value >> 8) & 0xFF;
    uint8Array[offset + 2] = (value >> 16) & 0xFF;
    uint8Array[offset + 3] = (value >> 24) & 0xFF;
}

// 辅助函数：读取 4 字节无符号整数（小端序）
function readUint32LE(uint8Array, offset) {
    return (uint8Array[offset]) |
           (uint8Array[offset + 1] << 8) |
           (uint8Array[offset + 2] << 16) |
           (uint8Array[offset + 3] << 24);
}

// 辅助函数：写入字符串
function writeString(uint8Array, offset, str) {
    var encoder = new TextEncoder();
    var bytes = encoder.encode(str);
    for (var i = 0; i < bytes.length; i++) {
        uint8Array[offset + i] = bytes[i];
    }
    return bytes.length;
}

// 辅助函数：读取字符串
function readString(uint8Array, offset, length) {
    var decoder = new TextDecoder();
    return decoder.decode(uint8Array.subarray(offset, offset + length));
}

// 新的文件尾追加函数（使用二进制数据，不使用 base64 编码）
function appendToFileTail(){    
    // 收集文本内容
    textForTail = mainBox.innerHTML.trim();
    
    // 检查是否有内容需要隐藏
    if(!textForTail && binaryFilesForTail.length === 0){        
        imageMsg.textContent = '没有要隐藏的内容';
        throw("box empty of content");
    }
    if(!originalCoverFile && preview.src.length < 100){                                                                             
        imageMsg.textContent = '请在点击此按钮前加载图像';
        throw("no image loaded");
    }
    imageMsg.innerHTML = '<span class="blink">处理中</span>';                //Get blinking message started
    
    // 设置编码进行中的标志位，防止updateCapacity被触发
    isEncodingInProgress = true;
    
    var pwdArray = imagePwd.value.split('|');
    var password = pwdArray[0];
    
    // 使用原始文件或从 preview.src 获取
    var processImage = function() {
        if (originalCoverFile) {
            var reader = new FileReader();
            reader.onload = function(e) {
                var arrayBuffer = e.target.result;
                var contentType = originalCoverFile.type || 'image/png';
                processImageData(arrayBuffer, contentType);
            };
            reader.readAsArrayBuffer(originalCoverFile);
        } else {
            fetch(preview.src)
                .then(response => {
                    var contentType = response.headers.get('content-type');
                    return response.blob().then(blob => ({ blob, contentType }));
                })
                .then(({ blob, contentType }) => {
                    return blob.arrayBuffer().then(arrayBuffer => ({ arrayBuffer, contentType }));
                })
                .then(({ arrayBuffer, contentType }) => {
                    processImageData(arrayBuffer, contentType);
                })
                .catch(error => {
                    console.error('Error appending data:', error);
                    imageMsg.textContent = '追加数据时出错: ' + error.message;
                });
        }
    };
    
    // 处理图像数据的核心函数 - 新的二进制实现
    var processImageData = function(arrayBuffer, contentType) {
        // 计算需要的总大小
        // 头部: 8 字节魔数 + 4 字节版本 + 4 字节密码标志 + 4 字节文本长度
        var headerSize = 8 + 4 + 4 + 4;
        var textEncoder = new TextEncoder();
        var textBytes = textForTail ? textEncoder.encode(textForTail) : new Uint8Array(0);
        var textLength = textBytes.length;
        
        // 文件表
        var fileTableSize = 4; // 文件数量
        var fileEntries = [];
        for (var i = 0; i < binaryFilesForTail.length; i++) {
            var file = binaryFilesForTail[i];
            var nameBytes = textEncoder.encode(file.name);
            var typeBytes = textEncoder.encode(file.type);
            var entry = {
                nameLength: nameBytes.length,
                nameBytes: nameBytes,
                typeLength: typeBytes.length,
                typeBytes: typeBytes,
                dataLength: file.data.byteLength,
                data: new Uint8Array(file.data)
            };
            fileEntries.push(entry);
            // 每个文件条目：4 字节名字长度 + 名字 + 4 字节类型长度 + 类型 + 4 字节数据长度 + 数据
            fileTableSize += 4 + entry.nameLength + 4 + entry.typeLength + 4 + entry.dataLength;
        }
        
        // 密码处理
        var hasPassword = password ? 1 : 0;
        
        // 计算总大小
        var totalHiddenSize = headerSize + textLength + fileTableSize;
        
        // 创建新的 ArrayBuffer
        var newBuffer = new ArrayBuffer(arrayBuffer.byteLength + totalHiddenSize);
        var newUint8Array = new Uint8Array(newBuffer);
        
        // 复制原始图像
        newUint8Array.set(new Uint8Array(arrayBuffer), 0);
        
        // 写入头部
        var offset = arrayBuffer.byteLength;
        // 魔数：PASSLOK_V2 (8 字节)
        var magicNumber = new Uint8Array([0x50, 0x41, 0x53, 0x53, 0x4C, 0x4F, 0x4B, 0x56]); // 'PASSLOKV'
        for (var i = 0; i < 8; i++) {
            newUint8Array[offset + i] = magicNumber[i];
        }
        offset += 8;
        // 版本：2
        writeUint32LE(newUint8Array, offset, 2);
        offset += 4;
        // 密码标志
        writeUint32LE(newUint8Array, offset, hasPassword);
        offset += 4;
        // 文本长度
        writeUint32LE(newUint8Array, offset, textLength);
        offset += 4;
        
        // 写入文本内容
        if (textLength > 0) {
            newUint8Array.set(textBytes, offset);
            offset += textLength;
        }
        
        // 写入文件表
        writeUint32LE(newUint8Array, offset, binaryFilesForTail.length);
        offset += 4;
        
        for (var i = 0; i < fileEntries.length; i++) {
            var entry = fileEntries[i];
            // 名字长度
            writeUint32LE(newUint8Array, offset, entry.nameLength);
            offset += 4;
            // 名字
            newUint8Array.set(entry.nameBytes, offset);
            offset += entry.nameLength;
            // 类型长度
            writeUint32LE(newUint8Array, offset, entry.typeLength);
            offset += 4;
            // 类型
            newUint8Array.set(entry.typeBytes, offset);
            offset += entry.typeLength;
            // 数据长度
            writeUint32LE(newUint8Array, offset, entry.dataLength);
            offset += 4;
            // 数据
            newUint8Array.set(entry.data, offset);
            offset += entry.dataLength;
        }
        
        // 创建新的 blob
        var newBlob = new Blob([newUint8Array], {type: contentType});
        var newUrl = URL.createObjectURL(newBlob);
        
        // 更新预览
        preview.src = newUrl;
        
        // 存储下载数据
        processedImageData = newUrl;
        processedImageFilename = 'stego-image-tail.' + (contentType.includes('png') ? 'png' : 'jpg');
        
        // 启用下载
        enableDownload();
        
        // 显示成功消息
        imageMsg.textContent = '二进制数据已追加到图像文件尾（未使用 base64 编码）。点击下载按钮保存图像。';
        
        // 设置冷却时间：编码完成后的 10 秒内完全禁用 updateCapacity（确保绝对安全）
        encodingCompleteCooldown = Date.now() + 10000;
        
        // 清除编码标志位，延迟一点，确保预览图片加载完成后不会触发updateCapacity
        setTimeout(function() {
            isEncodingInProgress = false;
        }, 2000);
        
        // 清理
        imagePwd.value = '';
        binaryFilesForTail = [];
        textForTail = '';
    };
    
    processImage();
}

//function to encode mainBox into the image
function encode(){
	var text = getCombinedContent();
	var isPNG = this.id == 'encodePNGBtn';

	if(!text){
		imageMsg.textContent = '没有要隐藏的内容';
		throw("box empty of content")
	}
	if(!originalCoverDataURL && preview.src.length < 100){																			//no image loaded
		imageMsg.textContent = '请在点击此按钮前加载图像';
		throw("no image loaded")
	}
	imageMsg.innerHTML = '<span class="blink">处理中</span>';				//Get blinking message started
	
	// 设置编码进行中的标志位，防止updateCapacity被触发
	isEncodingInProgress = true;
	
	// 始终使用压缩
	var array2embed = toBin(LZString.compressToBase64(text).replace(/=+$/,''))
	
	var pwdArray = imagePwd.value.split('|'); 														//in case there is a hidden message and password
	
	// 智能密码始终禁用
	var iter = 0;
	
	if(pwdArray[1]) var iter2 = 0;		//for hidden message
	if(pwdArray[2]){
		var array2embed2 = toBin(LZString.compressToBase64(pwdArray[2]).replace(/=+$/,''))
	}
	
	function onEncodingComplete(msg) {
		imagePwd.value = '';
		
		// 设置冷却时间：编码完成后的 10 秒内完全禁用 updateCapacity（确保绝对安全）
		encodingCompleteCooldown = Date.now() + 10000;
		
		// 延迟清除编码进行中的标志
		setTimeout(function() {
			isEncodingInProgress = false;
		}, 2000);
		
		if(msg) {
			imageMsg.textContent = msg;
			return;
		}
		
		// Store the image data for download
		processedImageData = preview.src;
		processedImageFilename = 'stego-image.' + (isPNG ? 'png' : 'jpg');
		
		// Enable download button
		enableDownload();
		
		// Update message
		imageMsg.textContent = '数据已隐藏在图像中。点击下载按钮保存图像。';
	}
	
	// 先恢复原始图像，再进行编码
	var encodeWithOriginal = function() {
		if(isPNG){
			setTimeout(function(){
				encodePNG(preview,array2embed,pwdArray[0],onEncodingComplete,
				false,iter,															//iter: add extra computations for weak Passwords; false: add extra noise even if compressed
				array2embed2,pwdArray[1],iter2										//for hidden message, if any
				);
				imagePwd.value = ''
			},10)
		}else{
			setTimeout(function(){
				encodeJPG(preview,array2embed,pwdArray[0],onEncodingComplete,
				false,iter,
				array2embed2,pwdArray[1],iter2
				);
				imagePwd.value = ''
			},10)
		}
	};
	
	if(originalCoverDataURL) {
		// 使用原始 data URL
		preview.src = originalCoverDataURL;
		// 等待图像加载完成后再编码
		preview.onload = function() {
			// 编码前临时禁用 onload，防止编码过程中再次触发
			preview.onload = null;
			encodeWithOriginal();
		};
	} else {
		// 没有原始 data URL，直接编码，先禁用 onload
		preview.onload = null;
		encodeWithOriginal();
	}
}

// 存储提取到的文件信息
var extractedFiles = [];

// 给链接添加不可编辑属性
function makeLinksNonEditable(container) {
	var links = container.querySelectorAll('a');
	links.forEach(function(link) {
		link.setAttribute('contenteditable', 'false');
		link.setAttribute('draggable', 'false');
		// 确保链接作为一个整体
		link.style.display = 'inline-block';
		link.style.userSelect = 'all';
		link.style.webkitUserSelect = 'all';
	});
}

// 确保提取页面的链接可以正常跳转
function makeDecodeLinksClickable(container) {
	var links = container.querySelectorAll('a');
	links.forEach(function(link) {
		// 确保链接有 target="_blank" 属性
		if (!link.hasAttribute('target')) {
			link.setAttribute('target', '_blank');
		}
		// 确保链接可以点击（移除可能存在的阻止跳转事件）
		link.style.pointerEvents = 'auto';
	});
}

// 处理提取的内容，分离图片和文本
function processExtractedContent(content, isDecodeScreen) {
	var imageListBoxTarget = isDecodeScreen ? imageListBoxDecode : imageListBox;
	var boxElement = isDecodeScreen ? mainBoxDecode : mainBox;
	
	// 重置提取文件列表
	extractedFiles = [];
	
	// 尝试解析分离的内容
	var tempDiv = document.createElement('div');
	tempDiv.innerHTML = content;
	
	var imageSection = tempDiv.querySelector('.stego-image-section');
	var textSection = tempDiv.querySelector('.stego-text-section');
	
	if(imageSection || textSection) {
		// 有分离的内容
		if(imageListBoxTarget && imageSection) {
			imageListBoxTarget.innerHTML = imageSection.innerHTML;
			// 收集提取到的文件信息
			collectExtractedFiles(imageSection);
		}
		if(textSection) {
			boxElement.innerHTML = textSection.innerHTML;
			// 给所有链接添加不可编辑属性
			makeLinksNonEditable(boxElement);
			// 如果是提取页面，确保链接可以跳转
			if(isDecodeScreen) {
				makeDecodeLinksClickable(boxElement);
			}
		} else if(imageSection && !imageListBoxTarget) {
			// 解码屏幕，直接显示所有内容
			boxElement.innerHTML = content;
			collectExtractedFiles(tempDiv);
			// 给所有链接添加不可编辑属性
			makeLinksNonEditable(boxElement);
			// 如果是提取页面，确保链接可以跳转
			if(isDecodeScreen) {
				makeDecodeLinksClickable(boxElement);
			}
		}
	} else {
		// 没有分离的内容，直接显示
		boxElement.innerHTML = content;
		collectExtractedFiles(tempDiv);
		// 给所有链接添加不可编辑属性
		makeLinksNonEditable(boxElement);
		// 如果是提取页面，确保链接可以跳转
		if(isDecodeScreen) {
			makeDecodeLinksClickable(boxElement);
		}
	}
	
	// 动态调整提取屏幕的容器样式
	if(isDecodeScreen) {
		updateDecodeContainerStyles();
	}
}

// 收集提取到的文件信息
function collectExtractedFiles(containerElement) {
	var fileLinks = containerElement.querySelectorAll('a[download][href^="data:"]');
	var images = containerElement.querySelectorAll('img[src^="data:"]');
	
	fileLinks.forEach(function(link) {
		extractedFiles.push({
			type: 'file',
			name: link.getAttribute('download') || 'downloaded_file',
			data: link.getAttribute('href'),
			element: link
		});
	});
	
	images.forEach(function(img, index) {
		// 尝试从图片元素获取原始文件名，或者根据 data URL 检测文件类型
		var src = img.getAttribute('src');
		var ext = 'png'; // 默认扩展名
		
		// 检测图片类型
		if (src.startsWith('data:image/jpeg') || src.startsWith('data:image/jpg')) {
			ext = 'jpg';
		} else if (src.startsWith('data:image/gif')) {
			ext = 'gif';
		} else if (src.startsWith('data:image/webp')) {
			ext = 'webp';
		} else if (src.startsWith('data:image/bmp')) {
			ext = 'bmp';
		}
		
		// 尝试从图片的 alt 属性或其他属性获取原始文件名
		var originalName = img.getAttribute('alt') || img.getAttribute('title') || '';
		var fileName;
		
		if (originalName) {
			// 如果有原始文件名，使用它
			fileName = originalName;
		} else {
			// 否则生成文件名，带正确的扩展名
			fileName = 'extracted_image_' + (index + 1) + '.' + ext;
		}
		
		extractedFiles.push({
			type: 'image',
			name: fileName,
			data: src,
			element: img
		});
	});
}

//extract text from the image
function decode(){  
	// Determine which screen's elements to use
	var isDecodeScreen = decodeScr.style.display !== 'none';
	var msgElement = isDecodeScreen ? imageMsgDecode : imageMsg;
	var pwdElement = isDecodeScreen ? imagePwdDecode : imagePwd;
	var boxElement = isDecodeScreen ? mainBoxDecode : mainBox;
	var previewElement = isDecodeScreen ? previewDecode : preview;

	msgElement.innerHTML = '<span class="blink">处理中</span>';                //Get blinking message started

	var pwdArray = pwdElement.value.split('|');                                      //in case there is a hidden message and password

	// First check for file tail steganography - 始终使用压缩
	checkFileTailStego(previewElement, pwdArray[0], true, function(tailData, tailMsg){
		if(tailMsg && tailMsg.slice(0,6) == 'Reveal'){
			var content = decryptSanitizer(tailData);
			processExtractedContent(content, isDecodeScreen);
			if(isDecodeScreen) {
				extractedContent = content;
				enableDecodeDownload();
			}
			msgElement.textContent = '从文件尾提取成功';
			boxElement.focus();
			pwdElement.value = '';
			return;
		}
		
		// If no file tail data found, try regular steganography - 智能密码始终禁用
		var iter = 0;

		if(pwdArray[1]) var iter2 = 0;        //for hidden message

		setTimeout(function(){
			decodeImage(previewElement,pwdArray[0],function(textBin,msg){
				var content;
				// 始终使用压缩
				content = decryptSanitizer(LZString.decompressFromBase64(fromBin(textBin)))
				processExtractedContent(content, isDecodeScreen);
				if(isDecodeScreen) {
					extractedContent = content;
					enableDecodeDownload();
				}
				if(msg && msg.slice(0,6) == '提取'){
					msg = '提取成功';
					boxElement.focus()
				}else{
					pwdElement.focus()
				}
				pwdElement.value = '';
				msgElement.textContent = msg
				},
				false,iter,
				
				pwdArray[1],function(textBin,msg){                                                            //for hidden message
				// 始终使用压缩
				msgElement.innerHTML = decryptSanitizer(LZString.decompressFromBase64(fromBin(textBin)))
				},
				iter2);
		},10);
	});
}

// Check for file tail steganography
function checkFileTailStego(imageElement, password, compressed, callback){
	// Fetch the image as blob
	fetch(imageElement.src)
		.then(response => response.blob())
		.then(blob => blob.arrayBuffer())
		.then(arrayBuffer => {
			var uint8Array = new Uint8Array(arrayBuffer);
			
			// 首先检查新的二进制格式 (PASSLOKV2 魔数)
			if (uint8Array.length >= 8) {
				// 检查文件末尾是否有新格式的魔数
				var foundV2 = false;
				var magicOffset = 0;
				
				// 从末尾向前搜索魔数 (最多搜索 1MB)
				var searchStart = Math.max(0, uint8Array.length - 1024 * 1024);
				for (var i = searchStart; i <= uint8Array.length - 8; i++) {
					if (uint8Array[i] === 0x50 && uint8Array[i+1] === 0x41 && 
						uint8Array[i+2] === 0x53 && uint8Array[i+3] === 0x53 && 
						uint8Array[i+4] === 0x4C && uint8Array[i+5] === 0x4F && 
						uint8Array[i+6] === 0x4B && uint8Array[i+7] === 0x56) {
						foundV2 = true;
						magicOffset = i;
						break;
					}
				}
				
				if (foundV2) {
					// 解析新的二进制格式
					var offset = magicOffset + 8;
					var version = readUint32LE(uint8Array, offset);
					offset += 4;
					var hasPassword = readUint32LE(uint8Array, offset);
					offset += 4;
					var textLength = readUint32LE(uint8Array, offset);
					offset += 4;
					
					// 检查密码
					if (hasPassword) {
						// 新格式暂未实现完整密码加密，预留接口
						// 这里简化处理，实际应用中需要加密数据
					}
					
					// 读取文本内容
					var textContent = '';
					if (textLength > 0) {
						var textDecoder = new TextDecoder();
						textContent = textDecoder.decode(uint8Array.subarray(offset, offset + textLength));
						offset += textLength;
					}
					
					// 读取文件表
					var fileCount = readUint32LE(uint8Array, offset);
					offset += 4;
					
					var filesHtml = '';
					for (var f = 0; f < fileCount; f++) {
						var nameLength = readUint32LE(uint8Array, offset);
						offset += 4;
						var fileName = readString(uint8Array, offset, nameLength);
						offset += nameLength;
						
						var typeLength = readUint32LE(uint8Array, offset);
						offset += 4;
						var fileType = readString(uint8Array, offset, typeLength);
						offset += typeLength;
						
						var dataLength = readUint32LE(uint8Array, offset);
						offset += 4;
						var fileData = uint8Array.subarray(offset, offset + dataLength);
						offset += dataLength;
						
						// 创建 data URL
						var fileBlob = new Blob([fileData], { type: fileType });
						var fileUrl = URL.createObjectURL(fileBlob);
						
						// 构建 HTML
						if (fileType.startsWith('image/')) {
							filesHtml += '<div class="image-list-item"><img src="' + fileUrl + '"><span class="image-filename">' + fileName + '</span></div>';
						} else {
							filesHtml += '<div class="file-list-item"><a download="' + fileName + '" href="' + fileUrl + '"><span class="file-icon">📄</span> ' + fileName + '</a></div>';
						}
					}
					
					// 组合内容
					var combinedContent = '';
					if (filesHtml) {
						combinedContent += '<div class="stego-image-section">' + filesHtml + '</div>';
					}
					if (textContent) {
						combinedContent += '<div class="stego-text-section">' + textContent + '</div>';
					}
					
					if (combinedContent) {
						callback(combinedContent, '提取成功');
						return;
					}
				}
			}
			
			// 如果没有找到新格式，尝试旧格式
			var decoder = new TextDecoder();
			var imageData = decoder.decode(arrayBuffer);
			
			// Look for our marker
			var marker = "PASSLOK_STEGO_TAIL";
			var startIndex = imageData.indexOf(marker);
			
			if(startIndex !== -1){
				// Found the marker, extract the data
				var endIndex = imageData.indexOf(marker, startIndex + marker.length);
				if(endIndex !== -1){
					var encodedData = imageData.substring(startIndex + marker.length, endIndex);
					
					// Check if password is required
					var passwordIndex = encodedData.indexOf('|');
					if(passwordIndex !== -1){
						var storedPassword = encodedData.substring(0, passwordIndex);
						var actualData = encodedData.substring(passwordIndex + 1);
						
						// Verify password
						if(storedPassword === password){
							// Decode the data
							var decodedData;
							try{
								if(compressed){
									decodedData = LZString.decompressFromBase64(actualData);
								}else{
									decodedData = b64DecodeUnicode(actualData);
								}
								if(decodedData){
							callback(decodedData, '提取成功');
							return;
						}
							}catch(e){
								console.error('Error decoding file tail data:', e);
							}
						}else{
							// Wrong password
							callback('', '密码错误');
							return;
						}
					}else{
						// No password, directly decode
						var decodedData;
						try{
							if(compressed){
								decodedData = LZString.decompressFromBase64(encodedData);
							}else{
								decodedData = b64DecodeUnicode(encodedData);
							}
							if(decodedData){
								callback(decodedData, '提取成功');
								return;
							}
						}catch(e){
							console.error('Error decoding file tail data:', e);
						}
					}
				}
			}
			
			// No file tail data found
			callback('', '没有找到文件尾隐写数据');
		})
		.catch(error => {
			console.error('Error checking file tail steganography:', error);
			callback('', '检查文件尾隐写时出错');
		});
}

//gets the histogram of an array, in this format: 0, 1, -1, 2, -2, ..., n, -n. Inputs are the array and n, output is the histogram. For testing purposes.
function getHistogram(array, n){
	var output = new Array(2*n + 2),
		length = array.length,
		counter1 = 0,
		counter2 = 0;
	
	for(var i = 0; i <= n; i++){
		counter1 = counter2 = 0;
		for(var j = 0; j < length; j++){
			if(array[j] == i) counter1++;
			if(array[j] == -i) counter2++
		}
		output[2*i] = counter1;
		output[2*i+1] = counter2
	}
	return output.slice(1)
}

//this is for showing and hiding text in the Password box
function showPwd(){
	if(showPwdMode.checked){
		imagePwd.type = "text"
	}else{
		imagePwd.type = "password"
	}
}



//for rich text editing
function formatDoc(sCmd, sValue){
	  document.execCommand(sCmd, false, sValue); mainBox.focus()
}

//this one escapes dangerous characters, preserving non-breaking spaces
function escapeHTML(str){
	escapeHTML.replacements = { "&": "&amp;", '"': "&quot;", "'": "&#039;", "<": "&lt;", ">": "&gt;" };
	str = str.replace(/&nbsp;/gi,'non-breaking-space')
	str = str.replace(/[&"'<>]/g, function (m){
		return escapeHTML.replacements[m];
	});
	return str.replace(/non-breaking-space/g,'&nbsp;')
}

//remove XSS vectors using DOMPurify
function decryptSanitizer(string){
	return DOMPurify.sanitize(string, {ADD_DATA_URI_TAGS: ['a']})
}

//The rest is modified from WiseHash. https://github.com/fruiz500/whisehash
//function to test key strength and come up with appropriate key stretching. Based on WiseHash
function keyStrength(pwd,display) {
	var entropy = entropycalc(pwd);
	
  if(display){
	if(entropy == 0){
		var msg = '这是一个已知的坏密钥!';
		var colorName = 'magenta'
	}else if(entropy < 20){
		var msg = '非常差!';
		var colorName = 'magenta'
	}else if(entropy < 40){
		var msg = '弱!';
		var colorName = 'red'
	}else if(entropy < 60){
		var msg = '中等';
		var colorName = 'orange'
	}else if(entropy < 90){
		var msg = '良好!';
		var colorName = 'green'
	}else if(entropy < 120){
		var msg = '优秀!';
		var colorName = 'blue'
	}else{
		var msg = '过度安全!';
		var colorName = 'cyan'
	}
  }

	var iter = Math.max(1,Math.min(20,Math.ceil(24 - entropy/5)));			//set the scrypt iteration exponent based on entropy: 1 for entropy >= 120, 20(max) for entropy <= 20
		
	msg = '密码熵: ' + Math.round(entropy*100)/100 + ' 位. ' + msg;
	
	if(display){
		document.getElementById('imageMsg').innerHTML = "<span id='pwdMsg'>" + msg + "</span>";
		document.getElementById('pwdMsg').style.color = colorName;
	}
	return iter
};

//takes a string and calculates its entropy in bits, taking into account the kinds of characters used and parts that may be in the general wordlist (reduced credit) or the blacklist (no credit)
function entropycalc(pwd){

//find the raw Keyspace
	var numberRegex = new RegExp("^(?=.*[0-9]).*$", "g");
	var smallRegex = new RegExp("^(?=.*[a-z]).*$", "g");
	var capRegex = new RegExp("^(?=.*[A-Z]).*$", "g");
	var base64Regex = new RegExp("^(?=.*[/+]).*$", "g");
	var otherRegex = new RegExp("^(?=.*[^a-zA-Z0-9/+]).*$", "g");

	pwd = pwd.replace(/\s/g,'');										//no credit for spaces

	var Ncount = 0;
	if(numberRegex.test(pwd)){
		Ncount = Ncount + 10;
	}
	if(smallRegex.test(pwd)){
		Ncount = Ncount + 26;
	}
	if(capRegex.test(pwd)){
		Ncount = Ncount + 26;
	}
	if(base64Regex.test(pwd)){
		Ncount = Ncount + 2;
	}
	if(otherRegex.test(pwd)){
		Ncount = Ncount + 31;											//assume only printable characters
	}

//start by finding words that might be on the blacklist (no credit)
	var pwd = reduceVariants(pwd);
	var wordsFound = pwd.match(blackListExp);							//array containing words found on the blacklist
	if(wordsFound){
		for(var i = 0; i < wordsFound.length;i++){
			pwd = pwd.replace(wordsFound[i],'');						//remove them from the string
		}
	}

//now look for regular words on the wordlist
	wordsFound = pwd.match(wordListExp);									//array containing words found on the regular wordlist
	if(wordsFound){
		wordsFound = wordsFound.filter(function(elem, pos, self) {return self.indexOf(elem) == pos;});	//remove duplicates from the list
		var foundLength = wordsFound.length;							//to give credit for words found we need to count how many
		for(var i = 0; i < wordsFound.length;i++){
			pwd = pwd.replace(new RegExp(wordsFound[i], "g"),'');									//remove all instances
		}
	}else{
		var foundLength = 0;
	}

	pwd = pwd.replace(/(.+?)\1+/g,'$1');								//no credit for repeated consecutive character groups

	if(pwd != ''){
		return (pwd.length*Math.log(Ncount) + foundLength*Math.log(wordLength + blackLength))/Math.LN2
	}else{
		return (foundLength*Math.log(wordLength + blackLength))/Math.LN2
	}
}

//take into account common substitutions, ignore spaces and case
function reduceVariants(string){
	return string.toLowerCase().replace(/[óòöôõo]/g,'0').replace(/[!íìïîi]/g,'1').replace(/[z]/g,'2').replace(/[éèëêe]/g,'3').replace(/[@áàäâãa]/g,'4').replace(/[$s]/g,'5').replace(/[t]/g,'7').replace(/[b]/g,'8').replace(/[g]/g,'9').replace(/[úùüû]/g,'u');
}

//this is for showing and hiding text in password input box
// function showPwd(){
// 	if(imagePwd.type == "password"){
// 		imagePwd.type = "text";
// 		showKey.src = hideImg	
// 	}else{
// 		imagePwd.type = "password";
// 		showKey.src = eyeImg
// 	}
// 	keyStrength(imagePwd.value.trim(),true)
// }

//for showing/hiding password fields
const eyeImg = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAMAAADXqc3KAAAASFBMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACrhKybAAAAF3RSTlMA5Qyz9kEFh3rd1sjDoGsfHRKwQIp+Qzv02bEAAACJSURBVCjPvVBJEoQgDMwCAfeFmfH/P51KkFKL0qN9SXdDVngRy8joHPK4XGyJbtvhohz+3G0ndHPxp0b1mojSqqyZsk+tqphFVN6S8cH+g3wQgwCrGtT3VjhB0BB26QGgN0aAGhDIZP/wUHLrUrk5g4RT83rcbxn3WJA90Y/zgs8nqY94d/b38AeFUhCT+3yIqgAAAABJRU5ErkJggg==",
	hideImg = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAMAAADXqc3KAAAAb1BMVEUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABt6r1GAAAAJHRSTlMAFNTiDPTNBvnaulFBAe/osrGBZCXSwIdnLhzIqKd7XFRLSjAYduwyAAAAuklEQVQoz62QRxbDIAwFhWkhwb07PeH+Z4wQPMjCS89KegP6AjiWSbF9oVzBQNyNlKZZ/s+wwpvLyXlkp7P5umiIcYDIwB0ZLWzrTb3GSQYbMsjDl3wj0fj6TDmpK7F60nnLeDCW2h6rgioBVZgmwlwUJoo6bkC7KRQ9iQ/MzuWtXyjKKcTpmVc8mht4Nu5NV+Y/UAKItaY7byHsOeSkp48uQSahO+kiISfD+ha/nbcLwxwFuzB1hUP5AR4JF1hy2DV7AAAAAElFTkSuQmCC";

// 打开下载弹窗
function openDownloadModal() {
	if (!extractedContent && extractedFiles.length === 0) {
		imageMsgDecode.textContent = '没有可下载的内容';
		return;
	}
	
	// 更新文件列表
	var fileListSection = document.getElementById('fileListSection');
	var extractedFileList = document.getElementById('extractedFileList');
	var downloadAllFilesBtn = document.getElementById('downloadAllFilesBtn');
	var downloadTextBtn = document.getElementById('downloadTextBtn');
	
	// 检查是否有文本内容
	var hasTextContent = false;
	if (extractedContent) {
		var tempDiv = document.createElement('div');
		tempDiv.innerHTML = extractedContent;
		var fileItems = tempDiv.querySelectorAll('.file-list-item, .image-list-item, .stego-image-section');
		fileItems.forEach(function(item) {
			item.remove();
		});
		var textContent = tempDiv.textContent || tempDiv.innerText || '';
		textContent = textContent.replace(/\n\s*\n\s*\n/g, '\n\n').trim();
		hasTextContent = textContent.length > 0;
	}
	
	// 设置复制文本按钮状态
	if (hasTextContent) {
		downloadTextBtn.disabled = false;
		downloadTextBtn.style.opacity = '1';
	} else {
		downloadTextBtn.disabled = true;
		downloadTextBtn.style.opacity = '0.45';
	}
	
	if (extractedFiles.length > 0) {
		// 有提取到的文件
		fileListSection.style.display = 'block';
		downloadAllFilesBtn.style.display = 'inline-block';
		
		extractedFileList.innerHTML = '';
		extractedFiles.forEach(function(file, index) {
			var fileItem = document.createElement('div');
			fileItem.style.cssText = 'padding: 8px; margin: 5px 0; border: 1px solid rgba(76, 175, 80, 0.25); border-radius: 5px; background: #1a1f26; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: background 0.2s ease;';
			fileItem.title = '点击下载';
			
			var fileNameSpan = document.createElement('span');
			fileNameSpan.textContent = file.name;
			fileNameSpan.style.cssText = 'flex-grow: 1; color: #e4e6eb;';
			
			fileItem.appendChild(fileNameSpan);
			
			fileItem.onclick = function() {
				downloadSingleFile(file);
			};
			
			fileItem.onmouseenter = function() {
				fileItem.style.background = '#25303d';
			};
			
			fileItem.onmouseleave = function() {
				fileItem.style.background = '#1a1f26';
			};
			
			extractedFileList.appendChild(fileItem);
		});
	} else {
		// 没有提取到的文件
		fileListSection.style.display = 'none';
		downloadAllFilesBtn.style.display = 'none';
	}
	
	downloadModal.style.display = 'flex';
}

// 关闭下载弹窗
function closeDownloadModal() {
	downloadModal.style.display = 'none';
}

// 下载单个文件
function downloadSingleFile(fileInfo) {
	var link = document.createElement('a');
	link.href = fileInfo.data;
	link.download = fileInfo.name;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
}

// 下载所有文件
function downloadAllFiles() {
	if (extractedFiles.length === 0) {
		return;
	}
	
	extractedFiles.forEach(function(file) {
		downloadSingleFile(file);
	});
	
	closeDownloadModal();
}

// 复制文本内容
function downloadText() {
	if (!extractedContent) {
		closeDownloadModal();
		return;
	}
	
	// 处理HTML内容，保留链接信息
	var tempDiv = document.createElement('div');
	tempDiv.innerHTML = extractedContent;
	
	// 移除文件列表相关的元素
	var fileItems = tempDiv.querySelectorAll('.file-list-item, .image-list-item, .stego-image-section');
	fileItems.forEach(function(item) {
		item.remove();
	});
	
	// 处理链接，将链接转换为"文字 [链接]"格式
	var links = tempDiv.querySelectorAll('a');
	links.forEach(function(link) {
		var href = link.getAttribute('href');
		var text = link.textContent || link.innerText || '';
		if (href && !href.startsWith('data:')) {
			// 如果是普通URL，保留链接格式
			var linkText = document.createTextNode(text + ' [' + href + ']');
			link.parentNode.replaceChild(linkText, link);
		} else {
			// 如果是data URL（下载链接），只保留文件名
			var fileName = link.getAttribute('download') || text;
			var fileText = document.createTextNode(fileName);
			link.parentNode.replaceChild(fileText, link);
		}
	});
	
	// 获取处理后的文本
	var textContent = tempDiv.textContent || tempDiv.innerText || '';
	
	// 清理多余的空白行
	textContent = textContent.replace(/\n\s*\n\s*\n/g, '\n\n').trim();
	
	// 尝试使用现代的 Clipboard API
	if (navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(textContent).then(function() {
			// 复制成功
			imageMsgDecode.textContent = '文本已复制到剪贴板！';
			closeDownloadModal();
		}).catch(function(err) {
			// 复制失败，使用备用方法
			fallbackCopyText(textContent);
		});
	} else {
		// 使用备用方法
		fallbackCopyText(textContent);
	}
}

// 备用复制文本方法
function fallbackCopyText(text) {
	var textArea = document.createElement('textarea');
	textArea.value = text;
	textArea.style.top = '0';
	textArea.style.left = '0';
	textArea.style.position = 'fixed';
	textArea.style.width = '2em';
	textArea.style.height = '2em';
	textArea.style.padding = '0';
	textArea.style.border = 'none';
	textArea.style.outline = 'none';
	textArea.style.boxShadow = 'none';
	textArea.style.background = 'transparent';
	
	document.body.appendChild(textArea);
	textArea.focus();
	textArea.select();
	
	try {
		var successful = document.execCommand('copy');
		if (successful) {
			imageMsgDecode.textContent = '文本已复制到剪贴板！';
		} else {
			imageMsgDecode.textContent = '复制失败，请手动复制';
		}
	} catch (err) {
		imageMsgDecode.textContent = '复制失败，请手动复制';
	}
	
	document.body.removeChild(textArea);
	closeDownloadModal();
}

// 打包下载 - 将所有内容打包为ZIP文件
function packageDownload() {
	if (!extractedContent && extractedFiles.length === 0) {
		closeDownloadModal();
		return;
	}
	
	// 创建新的 ZIP 实例
	var zip = new JSZip();
	
	// 处理文本内容
	if (extractedContent) {
		var tempDiv = document.createElement('div');
		tempDiv.innerHTML = extractedContent;
		
		// 先提取文件，然后处理文本
		var fileItems = tempDiv.querySelectorAll('.file-list-item, .image-list-item, .stego-image-section');
		fileItems.forEach(function(item) {
			item.remove();
		});
		
		// 获取纯文本内容
		var textContent = tempDiv.textContent || tempDiv.innerText || '';
		textContent = textContent.replace(/\n\s*\n\s*\n/g, '\n\n').trim();
		
		// 如果有文本内容，添加到 ZIP
		if (textContent.length > 0) {
			zip.file('extracted_text.txt', textContent);
		}
	}
	
	// 处理提取的文件
	extractedFiles.forEach(function(file) {
		// 将 data URL 转换为 Blob
		var dataUrl = file.data;
		var base64Index = dataUrl.indexOf('base64,');
		
		if (base64Index !== -1) {
			var base64Data = dataUrl.substring(base64Index + 7);
			var byteCharacters = atob(base64Data);
			var byteNumbers = new Array(byteCharacters.length);
			
			for (var i = 0; i < byteCharacters.length; i++) {
				byteNumbers[i] = byteCharacters.charCodeAt(i);
			}
			
			var byteArray = new Uint8Array(byteNumbers);
			zip.file(file.name, byteArray);
		}
	});
	
	// 生成 ZIP 文件并下载
	zip.generateAsync({type: 'blob'})
		.then(function(content) {
			var url = URL.createObjectURL(content);
			var link = document.createElement('a');
			link.href = url;
			link.download = 'extracted_content.zip';
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
			URL.revokeObjectURL(url);
			
			closeDownloadModal();
		})
		.catch(function(error) {
			console.error('Error creating ZIP:', error);
			imageMsgDecode.textContent = '创建ZIP文件失败';
		});
}
