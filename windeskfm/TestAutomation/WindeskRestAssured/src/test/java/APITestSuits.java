import Model.Location;
import Model.Place;
import io.restassured.builder.RequestSpecBuilder;
import io.restassured.builder.ResponseSpecBuilder;
import io.restassured.filter.log.LogDetail;
import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import io.restassured.specification.ResponseSpecification;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import static io.restassured.RestAssured.baseURI;
import static io.restassured.RestAssured.given;

public class APITestSuits {
    RequestSpecification requestSpec;
    ResponseSpecification responseSpec;

    @BeforeClass
    public void Setup() {

        baseURI = "https://gorest.co.in/public/v1";

        requestSpec = new RequestSpecBuilder().log(LogDetail.URI).setContentType(ContentType.JSON).build();

        responseSpec = new ResponseSpecBuilder().expectContentType(ContentType.JSON).expectStatusCode(200).log(LogDetail.BODY).build();
    }


    @Test
    public void requestResponseSpecificationn() {
        // https://gorest.co.in/public/v1/users?page=3

        given().param("page", 1)  // ?page=1  şeklinde linke ekleniyor
                .spec(requestSpec)

                .when().get("/users")  // ?page=1

                .then().spec(responseSpec);
    }

    @Test
    public void extractJsonAll_POJO() {  // POJO : JSON nesnesi : locationNesnesi
        Location locationNesnesi = given().when().get("http://api.zippopotam.us/us/90210")

                .then()
                //.log().body()
                .extract().body().as(Location.class)
                // // Location şablonuna
                ;

        System.out.println("locationNesnesi.getCountry() = " + locationNesnesi.getCountry());

        for (Place p : locationNesnesi.getPlaces())
            System.out.println("p = " + p);

        System.out.println(locationNesnesi.getPlaces().get(0).getPlacename());
    }
}
