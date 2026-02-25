package StepDefinitions;

import Model.Parent;
import io.cucumber.java.en.Then;

public class CreateUserSteps extends Parent {
    @Then("Create User With Json File")
    public void createUserWithJsonFile(){
        setup();
        createUserJson();
        createUserMap();
        createUserClass();
        getUserByID();
        updateUser();
        deleteUser();
        deleteUserNegative();
    }
}
