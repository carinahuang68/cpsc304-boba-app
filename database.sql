DROP TABLE Badge CASCADE CONSTRAINTS;
DROP TABLE Customer CASCADE CONSTRAINTS;
DROP TABLE Shop CASCADE CONSTRAINTS;
DROP TABLE AtLocation CASCADE CONSTRAINTS;
DROP TABLE ShopOwner CASCADE CONSTRAINTS;
DROP TABLE Drink CASCADE CONSTRAINTS;
DROP TABLE Customization CASCADE CONSTRAINTS;
DROP TABLE Customize CASCADE CONSTRAINTS;
DROP TABLE PostedReview CASCADE CONSTRAINTS;
DROP TABLE MadeReaction CASCADE CONSTRAINTS;
DROP TABLE Earn CASCADE CONSTRAINTS;

-- 1. Badge
CREATE TABLE Badge (
    bname VARCHAR(50) PRIMARY KEY,
    criteria VARCHAR(100) UNIQUE NOT NULL
);

INSERT INTO Badge VALUES ('Reviewer Lv1', 'Wrote first review');
INSERT INTO Badge VALUES ('Bubble Lover', 'Reviewed 5 bubble teas');
INSERT INTO Badge VALUES ('Trend Setter', 'Got 10 reactions on a review');
INSERT INTO Badge VALUES ('Early Bird', 'Posted first morning review');
INSERT INTO Badge VALUES ('Supporter', 'Reacted to 10 reviews');
INSERT INTO Badge VALUES ('Top Reactor', 'Reacted to all reviews');
INSERT INTO Badge VALUES ('Top Achiever', 'Earned the most number of badges');

-- 2. Customer
CREATE TABLE Customer (
    email VARCHAR(50) PRIMARY KEY,
    nickname VARCHAR(30) NOT NULL
);

INSERT INTO Customer VALUES ('alice@gmail.com', 'Alice');
INSERT INTO Customer VALUES ('bob@gmail.com', 'Bob');
INSERT INTO Customer VALUES ('cindy@gmail.com', 'Cindy');
INSERT INTO Customer VALUES ('david@gmail.com', 'David');
INSERT INTO Customer VALUES ('emma@gmail.com', 'Emma');



-- 3. Shop
CREATE TABLE Shop (
    shopName VARCHAR(50) PRIMARY KEY,
    description VARCHAR(100)
);

INSERT INTO Shop VALUES ('BobaTime', 'Trendy bubble tea shop');
INSERT INTO Shop VALUES ('TeaJoy', 'Fruit tea specialist');
INSERT INTO Shop VALUES ('GongCha', 'Classic milk tea brand');
INSERT INTO Shop VALUES ('Chatime', 'Modern tea and snack cafe');
INSERT INTO Shop VALUES ('Presotea', 'Freshly brewed tea');


-- 4. AtLocation
CREATE TABLE AtLocation (
    address VARCHAR(80) PRIMARY KEY,
    region VARCHAR(30),
    shopName VARCHAR(50) UNIQUE NOT NULL,
    FOREIGN KEY (shopName) REFERENCES Shop(shopName)
        ON DELETE CASCADE
);

INSERT INTO AtLocation VALUES ('123 Main St', 'Vancouver', 'BobaTime');
INSERT INTO AtLocation VALUES ('456 Broadway', 'Vancouver', 'TeaJoy');
INSERT INTO AtLocation VALUES ('789 Burrard St', 'Burnaby', 'GongCha');
INSERT INTO AtLocation VALUES ('1010 Robson St', 'Richmond', 'Chatime');
INSERT INTO AtLocation VALUES ('2020 Oak St', 'Vancouver', 'Presotea');

-- 5. ShopOwner
CREATE TABLE ShopOwner (
    email VARCHAR(50) PRIMARY KEY,
    nickname VARCHAR(30) NOT NULL,
    verified CHAR(1) CHECK (verified IN ('Y','N')) NOT NULL,
    shopName VARCHAR(50) NOT NULL,
    FOREIGN KEY (shopName) REFERENCES Shop(shopName)
);


INSERT INTO ShopOwner VALUES ('owner_boba@gmail.com', 'Lily', 'Y', 'BobaTime'); 
INSERT INTO ShopOwner VALUES ('owner_tea@gmail.com', 'Tom', 'Y', 'TeaJoy'); 
INSERT INTO ShopOwner VALUES ('owner_gong@gmail.com', 'Helen', 'Y', 'GongCha');
INSERT INTO ShopOwner VALUES ('owner_chat@gmail.com', 'Mark', 'N', 'Chatime');
INSERT INTO ShopOwner VALUES ('owner_pre@gmail.com', 'Sophia', 'Y', 'Presotea');


-- 6. Drink
CREATE TABLE Drink (
    drinkID INT PRIMARY KEY,
    base VARCHAR(30),
    topping VARCHAR(30),
    drinkName VARCHAR(50),
    shopName VARCHAR(50) NOT NULL,
    email VARCHAR(50),
    createDate DATE,
    FOREIGN KEY (shopName) REFERENCES Shop(shopName),
    FOREIGN KEY (email) REFERENCES ShopOwner(email)
        ON DELETE SET NULL
);

INSERT INTO Drink VALUES (1, 'Black Tea', 'Pearl', 'Classic Milk Tea', 'BobaTime', 'owner_boba@gmail.com', DATE '2024-10-01');
INSERT INTO Drink VALUES (2, 'Green Tea', 'Grass Jelly', 'Matcha Latte', 'TeaJoy', 'owner_tea@gmail.com', DATE '2024-10-02');
INSERT INTO Drink VALUES (3, 'Oolong', 'Pudding', 'Oolong Milk Tea', 'GongCha', 'owner_gong@gmail.com', DATE '2024-10-03');
INSERT INTO Drink VALUES (4, 'Earl Grey', 'Boba', 'London Fog', 'Chatime', 'owner_chat@gmail.com', DATE '2024-10-04');
INSERT INTO Drink VALUES (5, 'Jasmine Tea', 'Aloe Vera', 'Jasmine Green', 'Presotea', 'owner_pre@gmail.com', DATE '2024-10-05');


-- 7. Customization
CREATE TABLE Customization (
    iceLevel INT,
    sugarLevel INT,
    drinkSize VARCHAR(20),
    extraTopping VARCHAR(30),
    PRIMARY KEY (iceLevel, sugarLevel, drinkSize, extraTopping)
);

INSERT INTO Customization VALUES (0, 0, 'Small', 'None');
INSERT INTO Customization VALUES (25, 50, 'Medium', 'Pearl');
INSERT INTO Customization VALUES (50, 75, 'Large', 'Grass Jelly');
INSERT INTO Customization VALUES (75, 100, 'Medium', 'Aloe');
INSERT INTO Customization VALUES (100, 100, 'Large', 'Pudding');
INSERT INTO Customization VALUES (25, 50, 'Medium', 'None');



-- 8. Customize
CREATE TABLE Customize (
    drinkID INT,
    iceLevel INT,
    sugarLevel INT,
    drinkSize VARCHAR(20),
    extraTopping VARCHAR(20),
    PRIMARY KEY (drinkID, iceLevel, sugarLevel, drinkSize, extraTopping),
    FOREIGN KEY (drinkID) REFERENCES Drink(drinkID),
    FOREIGN KEY (iceLevel, sugarLevel, drinkSize, extraTopping) REFERENCES Customization 
);

INSERT INTO Customize VALUES (1, 0, 0, 'Small', 'None');
INSERT INTO Customize VALUES (2, 25, 50, 'Medium', 'Pearl');
INSERT INTO Customize VALUES (3, 50, 75, 'Large', 'Grass Jelly');
INSERT INTO Customize VALUES (4, 75, 100, 'Medium', 'Aloe');
INSERT INTO Customize VALUES (5, 100, 100, 'Large', 'Pudding');
INSERT INTO Customize VALUES (3, 25, 50, 'Medium', 'None');



-- 9. PostedReview
CREATE TABLE PostedReview (
    reviewID INT PRIMARY KEY,
    rating INT,
    reviewComment VARCHAR(200),
    price NUMERIC(5,2),
    post_email VARCHAR(50) NOT NULL,
    postDate TIMESTAMP,
    drinkID INT NOT NULL,
    iceLevel INT NOT NULL,
    sugarLevel INT NOT NULL,
    drinkSize VARCHAR(20) NOT NULL,
    extraTopping VARCHAR(20) NOT NULL,
    FOREIGN KEY (post_email) REFERENCES Customer(email)
        ON DELETE CASCADE,
    FOREIGN KEY (drinkID) REFERENCES Drink(drinkID),
    FOREIGN KEY (iceLevel, sugarLevel, drinkSize, extraTopping) REFERENCES Customization
);

INSERT INTO PostedReview VALUES (101, 5, 'Amazing milk tea!', 6.99, 'alice@gmail.com',   TO_TIMESTAMP('2024-11-01 14:20:00', 'YYYY-MM-DD HH24:MI:SS'),   1, 25, 50, 'Medium', 'Pearl' );  
INSERT INTO PostedReview VALUES (106, 3, 'Strong matcha but too sweet for me', 7.50, 'alice@gmail.com',   TO_TIMESTAMP('2024-11-24 15:08:00', 'YYYY-MM-DD HH24:MI:SS'),   2, 25, 50, 'Medium', 'None' );  
INSERT INTO PostedReview VALUES (102, 4, 'Pretty good, but a bit sweet.', 7.49, 'bob@gmail.com',   TO_TIMESTAMP('2024-11-02 13:00:00', 'YYYY-MM-DD HH24:MI:SS'),   2, 50, 75, 'Large', 'Grass Jelly' );  
INSERT INTO PostedReview VALUES (103, 3, 'Too bitter for my taste.', 5.99, 'cindy@gmail.com',   TO_TIMESTAMP('2024-11-03 10:45:00', 'YYYY-MM-DD HH24:MI:SS'),   3, 0, 0, 'Small', 'None' );  
INSERT INTO PostedReview VALUES (104, 5, 'Love the cream top!', 8.25, 'emma@gmail.com',   TO_TIMESTAMP('2024-11-04 16:10:00', 'YYYY-MM-DD HH24:MI:SS'),   4, 75, 100, 'Medium', 'Aloe' );  
INSERT INTO PostedReview VALUES (105, 2, 'Not worth the price.', 9.00, 'david@gmail.com',   TO_TIMESTAMP('2024-11-05 18:00:00', 'YYYY-MM-DD HH24:MI:SS'),   5, 100, 100, 'Large', 'Pudding' );




-- 10. MadeReaction
CREATE TABLE MadeReaction (
    reviewID INT,
    reactionID INT,
    react_email VARCHAR(50) NOT NULL,
    emoji VARCHAR(20),
    PRIMARY KEY (reviewID, reactionID),
    UNIQUE (react_email, reviewID),
    FOREIGN KEY (reviewID) REFERENCES PostedReview(reviewID)
        ON DELETE CASCADE,
    FOREIGN KEY (react_email) REFERENCES Customer(email)
        ON DELETE SET NULL
);


INSERT INTO MadeReaction VALUES (101, 1, 'bob@gmail.com', 'Like');
INSERT INTO MadeReaction VALUES (101, 2, 'cindy@gmail.com', 'Love');
INSERT INTO MadeReaction VALUES (102, 1, 'alice@gmail.com', 'Like');
INSERT INTO MadeReaction VALUES (103, 1, 'emma@gmail.com', 'Laugh');
INSERT INTO MadeReaction VALUES (104, 1, 'david@gmail.com', 'Wow');

INSERT INTO MadeReaction VALUES (101, 3, 'emma@gmail.com', 'Laugh');
INSERT INTO MadeReaction VALUES (102, 2, 'emma@gmail.com', 'Laugh');
INSERT INTO MadeReaction VALUES (104, 2, 'emma@gmail.com', 'Love');
INSERT INTO MadeReaction VALUES (105, 1, 'emma@gmail.com', 'Laugh');
INSERT INTO MadeReaction VALUES (106, 1, 'emma@gmail.com', 'Laugh');


-- 11. Earn
CREATE TABLE Earn (
    email VARCHAR(50),
    bname VARCHAR(50),
    PRIMARY KEY (email, bname),
    FOREIGN KEY (email) REFERENCES Customer(email)
        ON DELETE CASCADE,
    FOREIGN KEY (bname) REFERENCES Badge(bname)
        ON DELETE CASCADE
);


INSERT INTO Earn VALUES ('alice@gmail.com', 'Reviewer Lv1');
INSERT INTO Earn VALUES ('alice@gmail.com', 'Bubble Lover');
INSERT INTO Earn VALUES ('alice@gmail.com', 'Supporter');
INSERT INTO Earn VALUES ('bob@gmail.com', 'Bubble Lover');
INSERT INTO Earn VALUES ('david@gmail.com', 'Supporter');
INSERT INTO Earn VALUES ('david@gmail.com', 'Reviewer Lv1');
INSERT INTO Earn VALUES ('david@gmail.com', 'Early Bird');

SELECT c.nickname, c.email
FROM Earn e JOIN Customer c On e.email = c.email
GROUP BY c.email, c.nickname
HAVING COUNT(*) >= All(SELECT COUNT(*)
				 FROM Earn
                 WHERE bname <> 'Top Achiever'
				 GROUP BY email);