export const guides = [
  {
    slug: 'zip-filename-encoding',
    zh: {
      title: 'ZIP 里的中文文件名乱码怎么办？',
      summary: '旧 ZIP 可能没有标明文件名编码。用 qing-zip 预览几种读法，确认目录名和文件名都正常后再解压。',
      sections: [
        {
          title: '先打开原来的 ZIP',
          body: '按 Ctrl+O 选择原包，看看列表里的中文是否正常。如果之前已经解压出一批乱码文件，先保留它们。切换编码只影响当前打开的压缩包，磁盘上已有的文件名不会跟着变。'
        },
        {
          title: '比较两种常见的中文编码',
          body: '点「切换文件名编码」，或从「··· → 视图 → 文件名代码页…」进入。简体中文可先试「简体中文 GBK」，繁体中文可试「繁体中文 Big5」。每换一次，窗口下方都会更新文件名示例。'
        },
        {
          title: '用熟悉的地名或项目名核对',
          body: '例如你知道包里有一份「苏州行程.pdf」，就找找预览里有没有这个名字。确认后点「应用」，再检查几层文件夹。如果选错了，回到同一窗口，选择「自动检测」并应用即可还原。'
        },
        {
          title: '解压到一个空文件夹',
          body: '按 Ctrl+E，把「保存到」指向空文件夹，解压后对照原包检查。若切换编码始终无效，可能是 ZIP 已标明 UTF-8 或带有有效的 Unicode 路径，qing-zip 会优先使用这些信息。若只有文档正文乱码，请在阅读器里调整文本编码。'
        }
      ]
    },
    en: {
      title: 'How to fix garbled Chinese filenames in a ZIP',
      summary: 'Older ZIP files may omit the encoding used for names. Preview a few alternatives in qing-zip before extracting the files on Windows.',
      sections: [
        {
          title: 'Open the original ZIP',
          body: 'Press Ctrl+O and choose the archive. Check whether names look garbled in the file list. Keep any files you already extracted. Changing the encoding affects only the open archive and leaves names on disk alone.'
        },
        {
          title: 'Compare the Chinese encodings',
          body: 'Click 切换文件名编码 or open ··· → 视图 → 文件名代码页…. Try 简体中文 GBK for Simplified Chinese or 繁体中文 Big5 for Traditional Chinese. The sample filenames update each time you choose an encoding.'
        },
        {
          title: 'Check a name you recognize',
          body: 'If you expect a travel itinerary called 苏州行程.pdf, look for that name in the preview. Click 应用 to apply the setting and check a few folders. To go back, choose 自动检测 in the same dialog and click 应用 again.'
        },
        {
          title: 'Extract to an empty folder',
          body: 'Press Ctrl+E, choose an empty folder under 保存到 and check the names after extraction. If the preview never changes, qing-zip may be honoring an explicit UTF-8 flag or a valid Unicode path in the ZIP. If only the text inside a document looks wrong, change the text encoding in your reader.'
        }
      ]
    }
  },
  {
    slug: 'split-and-nested-archives',
    zh: {
      title: '如何解压 7z 分卷和多层压缩包？',
      summary: '遇到 .7z.001、.7z.002，先找齐分卷。遇到 ZIP 里又套着 7z，可以让 qing-zip 逐层展开。',
      sections: [
        {
          title: '把同一组分卷放在一起',
          body: '将「相册.7z.001」「相册.7z.002」等文件放在同一目录，保留原名。按 Ctrl+O 打开第一卷「相册.7z.001」即可。数字分卷 ZIP 同样从 .zip.001 开始。若提示缺卷，按提示补齐对应文件，别把后面的卷改成 .001。'
        },
        {
          title: '按需要选择解压方式',
          body: '如果打开第一卷就能看见所需照片，按 Ctrl+E 普通解压即可。若包里还有压缩包，想一次全部展开，打开「工具箱 → 批量深度解压」，拖入第一卷或最外层的压缩包。'
        },
        {
          title: '核对保存位置，保留原包',
          body: '在批量窗口中，「保存到」留空时，结果会分别放在各原包旁的独立文件夹里。也可以指定一个新位置。让「全部成功后将原包移入回收站」保持关闭，点「开始深度解压」。完成后从任务中查看实际路径。'
        },
        {
          title: '内层密码不同怎么办？',
          body: '在「任务」中继续深度解压，按「待处理项目」里的来源路径找到对应的内层包。输入它的密码，点「重试所选项目」。暂时拿不到密码时，可以选「保留此包并继续」，之后再单独处理这个包。'
        }
      ]
    },
    en: {
      title: 'How to extract split 7z files and nested archives',
      summary: 'Files ending in .7z.001 and .7z.002 belong to a set of volumes. A ZIP containing another archive needs a different approach. Here is how to handle both in qing-zip.',
      sections: [
        {
          title: 'Keep all volumes together',
          body: 'Put Album.7z.001, Album.7z.002 and the rest of the set in one folder. Keep the original names. Press Ctrl+O and open Album.7z.001. For numbered ZIP volumes, start with .zip.001. If a volume is missing, get the named file. Renaming a later part to .001 will not replace it.'
        },
        {
          title: 'Decide how far to unpack',
          body: 'If you can already see your photos, press Ctrl+E for ordinary extraction. To unpack archives inside other archives, open 工具箱 → 批量深度解压 and drag in the first volume or the outermost archive.'
        },
        {
          title: 'Choose a destination and keep the originals',
          body: 'Leave 保存到 blank to give each archive its own folder alongside the original, or choose a new location. Leave 全部成功后将原包移入回收站 off to keep the originals, then click 开始深度解压. Check the task report for the final paths.'
        },
        {
          title: 'Enter a different password for an inner archive',
          body: 'Resume the task under 任务. Use the source path under 待处理项目 to identify the inner archive. Enter its password and click 重试所选项目 to retry just that item. If you need to ask for the password, choose 保留此包并继续 to keep the archive and continue with the rest.'
        }
      ]
    }
  },
  {
    slug: 'extract-selected-files',
    zh: {
      title: '只解压选中的文件，怎样保留同名旧文件？',
      summary: '只需要压缩包里的一份合同或几张照片？先按路径选对文件，再决定遇到重名时保留两份，还是跳过新文件。',
      sections: [
        {
          title: '从整个压缩包里找文件',
          body: '打开压缩包，按 Ctrl+F 输入文件名或部分路径。找不到时，把查找范围从「当前目录及子目录」改为「整个压缩包」。如果有几份同名的「合同.pdf」，选中一项后按 Ctrl+Enter 可定位到它所在的目录。'
        },
        {
          title: '确认只解压选中项目',
          body: '勾选需要的文件，点「解压选中」。核对「解压范围」里的「选中项目」数量和「保存到」的位置。如果想原样取出包里的文件，关闭「深度解压」，再查看预计输出目录。'
        },
        {
          title: '决定如何处理同名文件',
          body: '普通解压时可先对照冲突清单中的路径、大小和修改时间。想保留两个版本，选「自动重命名」，新文件会换名保存。只想补上缺少的文件，选「跳过已有文件」。拿不准时，换一个空目录再点「开始解压」。'
        },
        {
          title: '需要补取刚才跳过的文件？',
          body: '在「任务」中查看跳过或改名的文件。若有「仅重试跳过的文件」按钮，点开后选择新位置或改用「自动重命名」，再重新解压。已经成功取出的文件无需再选一次。'
        }
      ]
    },
    en: {
      title: 'Extract selected files without overwriting existing copies',
      summary: 'Find one contract or a few photos inside an archive. When the destination already contains a file with the same name, keep both versions or skip the incoming copy.',
      sections: [
        {
          title: 'Search the whole archive',
          body: 'Open the archive and press Ctrl+F. Enter a filename or part of a path. To look beyond the current folder and its subfolders, choose 整个压缩包. If several results are called Contract.pdf, select one and press Ctrl+Enter to see its folder.'
        },
        {
          title: 'Check the selection',
          body: 'Tick the files you want and click 解压选中. Check the number beside 选中项目 and the destination under 保存到. To keep any inner archives intact, switch off 深度解压 and review the expected output folder.'
        },
        {
          title: 'Choose what happens to duplicate names',
          body: 'For ordinary extraction, compare paths, sizes and modification times in the conflict list. Choose 自动重命名 to save the incoming file under a new name, or 跳过已有文件 to fill in only missing files. If in doubt, choose an empty folder before clicking 开始解压.'
        },
        {
          title: 'Retrieve a skipped file later',
          body: 'Open 任务 and check the skipped and renamed files. If 仅重试跳过的文件 is available, click it and choose a different destination or select 自动重命名. Retry extraction to get the skipped files without selecting the successful ones again.'
        }
      ]
    }
  },
  {
    slug: 'create-and-verify-zip',
    zh: {
      title: '如何创建 ZIP 并用 SHA-256 核对传输结果？',
      summary: '发送前检查压缩包能否完整读取，接收后比对 SHA-256，确认收到的文件与发出时一致。',
      sections: [
        {
          title: '把要分享的文件放进同一个包',
          body: '把文件或文件夹拖到 qing-zip 首页右侧的「新建压缩包」。检查来源，在「名称」和「保存到」里确认文件名与位置。拖入多个来源时，要合成一个 ZIP，就让「每个来源单独压缩」保持未勾选。'
        },
        {
          title: '选择 ZIP 和 Deflate',
          body: '把「格式」设为 ZIP，在「分卷与高级设置」里将「压缩方法」设为 Deflate。普通分享可用标准压缩级别，保持单卷，方便对方用常见工具打开。若要设置密码，先确认对方的解压工具支持所选加密算法。'
        },
        {
          title: '等到完整性检查通过',
          body: '勾选「创建后检查完整性」，点「创建压缩包」。在同一条任务里等到「检查通过」再发送。已有的 ZIP 也能检查，打开它后按 Ctrl+T 即可。'
        },
        {
          title: '让接收方比对 SHA-256',
          body: '在「工具箱 → 计算校验值」里选择生成的 ZIP，计算并复制 SHA-256 发给对方。对方用同一工具计算收到的 ZIP，再把你提供的值粘贴到「比对校验值」中。若结果不一致，先确认双方选的是同一版本，再重新传输并核对。'
        }
      ]
    },
    en: {
      title: 'Create a ZIP and verify the transfer with SHA-256',
      summary: 'Test that the ZIP can be read before sending it. After the transfer, compare SHA-256 checksums to confirm the recipient got the same file.',
      sections: [
        {
          title: 'Gather files into a single ZIP',
          body: 'Drag files or folders onto 新建压缩包 on the right of the qing-zip home screen. Review the sources, name (名称) and destination (保存到). For one ZIP containing several sources, leave 每个来源单独压缩 unchecked.'
        },
        {
          title: 'Choose ZIP with Deflate',
          body: 'Set 格式 to ZIP. Open 分卷与高级设置 and choose Deflate under 压缩方法. A single volume at the standard compression level works with common extraction tools. If you need a password, check that the recipient’s tool supports the encryption method you choose.'
        },
        {
          title: 'Wait for the integrity check',
          body: 'Select 创建后检查完整性 and click 创建压缩包. Wait for the task to report 检查通过 before sharing the file. To test an existing ZIP, open it and press Ctrl+T.'
        },
        {
          title: 'Compare SHA-256 checksums',
          body: 'Open 工具箱 → 计算校验值, select the finished ZIP and calculate its checksums. Send the SHA-256 value to the recipient. They can run the same tool on their copy and paste your value into 比对校验值. If the values differ, check that both sides chose the same version, then transfer the file again and compare.'
        }
      ]
    }
  }
]
