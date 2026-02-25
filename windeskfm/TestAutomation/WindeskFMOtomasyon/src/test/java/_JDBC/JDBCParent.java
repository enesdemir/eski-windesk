package _JDBC;

import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

public class JDBCParent {
    public static Connection connection;
    public static Statement statement;

    @BeforeClass
    public void DBConnectionOpen(){
        String hostUrl = "";
        String username = "";
        String password = "";

        try {
            connection = DriverManager.getConnection(hostUrl,username,password);

        }catch (Exception e){
            System.out.println(e.getMessage());
        }
    }

    @AfterClass
    public void DBConnectionClose(){
        try{
            connection.close();
        }catch (SQLException e){
            throw new RuntimeException(e);
        }
    }
}
