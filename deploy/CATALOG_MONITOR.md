# 官网目录性能监测

生产机的 `soford-catalog-monitor.timer` 每 15 分钟运行一次，加入最多 30 秒随机延迟。服务以临时低权限用户运行。它读取本机商品 API、公开目录 HTML、同一筛选的公开 API 和首个商品的 350px 缩略图。系统日志记录 UTC 时间、状态、字节数、分段耗时、校验结果和告警事件。留存随主机 journal 配置。告警仅保存在服务器。

```sh
systemctl list-timers soford-catalog-monitor.timer
journalctl -u soford-catalog-monitor.service --since '24 hours ago' -o cat
sudo cat /var/lib/soford-catalog-monitor/status.json
journalctl -u soford-catalog-monitor.service -o cat | grep -E 'ALERT|RECOVERED|MONITOR_'
```

HTTP、传输或内容校验失败当次触发 ALERT。初始总耗时预算为源站 500ms、HTML 和公网目录各 1500ms、图片 2000ms。任何一项超过预算或 DNS 超过 250ms，连续三个异常样本触发告警。同一个检查项持续异常仅记录一次，性能异常升级为失败时再记录一次。连续两次正常记录 RECOVERED。状态文件按检查项保存 active、current 和连续计数。性能告警不改变服务退出码。超过 30 分钟没有数据时，下次成功启动检查会记录 MONITOR_GAP 并重新计数。主机或定时器停机期间无法自行告警。

运行 `python deploy/test_monitor_catalog.py` 验证状态转换。安装或更新服务后检查 `systemctl is-enabled soford-catalog-monitor.timer` 和状态文件的 UTC 时间。跨地区的 HTTPS HEAD 探测只说明域名连接情况，迁移前应对照各地区目标页面的实际访问时延和买家分布。官网与 ERP 共用主机名，接入边缘缓存应限定在版本化的公开静态资源，排除 ERP、询价和动态商品数据。

服务退出码 1 表示至少一个检查未通过。查看 `curlError`、`status`、`valid` 判断连接、HTTP 或内容错误。各请求使用独立连接。源站请求在前，可能预热缓存。公网请求来自生产机，不能代表海外买家。DNS、TCP、TLS、等待首字节和整体耗时单位为毫秒。缩略图域名或格式改变时需更新校验。

部署时从已验证的 release 目录安装 `deploy/monitor-catalog.py` 到 `/usr/local/lib/soford/`，将同版本的两个监测单元安装到 `/etc/systemd/system/`。执行 `systemctl daemon-reload`，先运行 `systemctl start soford-catalog-monitor.service`，通过后执行 `systemctl enable --now soford-catalog-monitor.timer`。若需暂停，执行 `systemctl disable --now soford-catalog-monitor.timer`。主站升级脚本不替换独立监测单元。

浏览器采样沿用 `PLAYWRIGHT_CORE` 和 Edge。运行 `node SofordWebsite/scripts/monitor-loading.mjs --live` 获取本机网络冷启动数据。加 `--slow-mobile` 为 390px、3 倍像素比、180ms 延迟、200000 B/s 下行的模拟 3G。浏览器 connect 字段含 TLS。catalogMs 仅为后端构造商品视图耗时，不含 JSON 输出。采样限制外部请求，LCP 截止至首图解码后约两秒。

真实蜂窝验收需手机关闭 Wi-Fi 后通过运营商网络访问目录。记录地区、网络制式、首图及 LCP，单独标记样本来源。地区探测节点的域名 HTTPS 时间、限速模拟和服务器日志不能替代该项。
