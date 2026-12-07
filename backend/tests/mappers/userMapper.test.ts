import { describe, it, expect } from "vitest";
import {
  mapUserPublicResponse,
  mapUserInput,
} from "../../src/mappers/userMapper";

describe("userMapper", () => {
  describe("mapUserPublicResponse", () => {
    it("should map a public user row to a public user response", () => {
      const user = {
        username: "test_user",
        first_name: "Test",
        last_name: "User",
        bio: "A test account",
        birthdate: "2000-01-01",
        avatar_url: "/avatar.svg",
        banner_url: "/banner.svg",
        created_at: new Date("2026-01-01"),
        followers_count: "10",
        following_count: "5",
      };

      const result = mapUserPublicResponse(user);

      expect(result).toEqual({
        username: "test_user",
        firstName: "Test",
        lastName: "User",
        bio: "A test account",
        birthdate: "2000-01-01",
        avatarUrl: "/avatar.svg",
        bannerUrl: "/banner.svg",
        createdAt: new Date("2026-01-01"),
        followersCount: "10",
        followingCount: "5",
      });
    });

    it("should preserve null values for optional public fields", () => {
      const user = {
        username: "test_user",
        first_name: "Test",
        last_name: "User",
        bio: null,
        birthdate: "2000-01-01",
        avatar_url: null,
        banner_url: null,
        created_at: new Date("2026-01-01"),
        followers_count: "0",
        following_count: "0",
      };

      const result = mapUserPublicResponse(user);

      expect(result.bio).toBeNull();
      expect(result.avatarUrl).toBeNull();
      expect(result.bannerUrl).toBeNull();
      expect(result.followersCount).toBe("0");
      expect(result.followingCount).toBe("0");
    });
  });

  describe("mapUserInput", () => {
    it("should map registration input to validated database input", () => {
      const userInput = {
        username: "test_user",
        firstName: "Test",
        lastName: "User",
        birthdate: "2000-01-01",
        email: "test@example.com",
        phoneNumber: "+966500000000",
        password: "TestPassword123!",
      };

      const result = mapUserInput(
        userInput,
        "hashed_password",
        "+966500000000",
      );

      expect(result).toEqual({
        username: "test_user",
        first_name: "Test",
        last_name: "User",
        birthdate: "2000-01-01",
        email: "test@example.com",
        phone_number: "+966500000000",
        password_hash: "hashed_password",
      });
    });

    it("should use null when the normalized phone number is null", () => {
      const userInput = {
        username: "test_user",
        firstName: "Test",
        lastName: "User",
        birthdate: "2000-01-01",
        email: "test@example.com",
        phoneNumber: "",
        password: "TestPassword123!",
      };

      const result = mapUserInput(userInput, "hashed_password", null);

      expect(result.phone_number).toBeNull();
    });
  });
});
