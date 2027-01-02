/**
 * e2e 管理器验收的"坏版本"载荷 (tests/manager/e2e_manager.py --bad): 启动即退出,
 * 用来验证升级回滚。tests/online/matrix_job.py 用作业自带 JDK 编译并 jar cfe 成 bad.jar。
 */
public class Bad {
    public static void main(String[] args) {
        System.exit(3);
    }
}
