import React, { useEffect, useState } from "react";
import { View, Text as NativeText, Pressable, TextInput, Modal, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { auth, app } from "../backend/firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, deleteField } from "firebase/firestore";
import axios from "axios";
import AvatarPickerModal, { AVATARS, AvatarArtwork } from "../components/AvatarPickerModal";
import { setProfileAvatar, useProfileAvatar } from "../components/avatarStore";
  

const Text = ({ style, ...props }) => (
    <NativeText {...props} style={[{ fontFamily: "Helvetica Neue" }, style]} />
);

export default function ProfilePage() {
    const router = useRouter();
    const db = getFirestore(app);

    const [loading, setLoading] = useState(true);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [userUid, setUserUid] = useState(null);

    const [role, setRole] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);

    const [first_name, setFirstName] = useState("");
    const [last_name, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [grade, setGrade] = useState("");
    const [school, setSchool] = useState("");
    const [genres, setGenres] = useState([]);

    const GENRE_OPTIONS = [
        "Fantasy",
        "Sci-Fi",
        "Mystery",
        "Romance",
        "Thriller",
        "Non-fiction",
        "Biography",
        "Historical Fiction",
        "Horror",
        "Young Adult",
    ];

    const [modalVisible, setModalVisible] = useState(false);
    const [editMode, setEditMode] = useState("profile");
    const [genreDropdownOpen, setGenreDropdownOpen] = useState(false);

    const [editFirstName, setEditFirstName] = useState("");
    const [editLastName, setEditLastName] = useState("");
    const [editPhone, setEditPhone] = useState("");
    const [editGrade, setEditGrade] = useState("");
    const [editSchool, setEditSchool] = useState("");
    const [editGenres, setEditGenres] = useState([]);
    const [savingProfile, setSavingProfile] = useState(false);
    const [saveError, setSaveError] = useState("");
    const [saveMessage, setSaveMessage] = useState("");
    const avatarId = useProfileAvatar();
    const [avatarPickerVisible, setAvatarPickerVisible] = useState(false);

    const gradeOptions = ["6", "7", "8", "9", "10", "11", "12"];


    const openModal = (mode = "profile") => {
        setEditMode(mode);
        setGenreDropdownOpen(false);
        setEditFirstName(first_name);
        setEditLastName(last_name);
        setEditPhone(phone);
        setEditGrade(grade);
        setEditSchool(school);
        setEditGenres(genres);
        setSaveError("");
        setSaveMessage("");
        setModalVisible(true);
    };

    const toggleGenre = (genre) => {
        if (editGenres.includes(genre)) {
            setEditGenres(editGenres.filter((g) => g !== genre));
        } else {
            setEditGenres([...editGenres, genre]);
        }
    };

    const loadProfile = async (uid) => {
        setLoading(true);
        try {
          const userRef = doc(db, "users", uid);
          const snap = await getDoc(userRef);
    
          if (snap.exists()) {
            const data = snap.data();
    
            // Missing fields stay as empty strings / empty arrays in UI state
            setFirstName(data.first_name ?? "");
            setLastName(data.last_name ?? "");
            setPhone(data.phone ?? "");
            setGrade(data.grade ?? "");
            setSchool(data.school ?? "");
            setGenres(Array.isArray(data.favoriteGenres) ? data.favoriteGenres : []);
          } else {
            // If doc doesn't exist for some reason, just show blanks
            setFirstName("");
            setLastName("");
            setPhone("");
            setGrade("");
            setSchool("");
            setGenres([]);
          }
        } finally {
          setLoading(false);
        }
    };

    const selectAvatar = (id) => {
        setProfileAvatar(id);
        setAvatarPickerVisible(false);
    };

    const saveProfile = async () => {
        if (!userUid) {
            setSaveError("Please sign in before saving your profile.");
            return;
        }

        const userRef = doc(db, "users", userUid);

        const updates = {};

        const editIdentity = editMode === "profile";
        const editDetails = editMode !== "genres";
        const editFavorites = editMode !== "details" && role !== "admin";
        const fn = editFirstName.trim();
        if (editIdentity) updates.first_name = fn || deleteField();

        const ln = editLastName.trim();
        if (editIdentity) updates.last_name = ln || deleteField();

        const p = editPhone.trim();
        if (editDetails) updates.phone = p || deleteField();

        if (editDetails && role !== "admin") updates.grade = editGrade || deleteField();

        const s = editSchool.trim();
        if (editDetails && role !== "admin") updates.school = s || deleteField();

        if (editFavorites) updates.favoriteGenres = editGenres.length ? editGenres : deleteField();

        setSavingProfile(true);
        setSaveError("");
        setSaveMessage("");
        try {
            // merge also creates the profile document if it does not exist yet.
            await setDoc(userRef, updates, { merge: true });

            if (editIdentity) { setFirstName(fn); setLastName(ln); }
            if (editDetails) { setPhone(p); setGrade(editGrade); setSchool(s); }
            if (editFavorites) setGenres(editGenres);
            setModalVisible(false);
            setSaveMessage("Your profile has been updated.");
        } catch (error) {
            console.error("Failed to save profile:", error);
            setSaveError("We couldn’t save your changes. Check your connection and try again.");
        } finally {
            setSavingProfile(false);
        }
    };

    const loadReviews = async (user) => {
        if (!user) {
            setReviews([]);
            setReviewsLoading(false);
            return;
        }

        try {
            const idToken = await user.getIdToken(true);
            const response = await fetch("https://bibliomaniacs-ytnd.onrender.com/get_user_reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ idToken }),
            });
            const data = await response.json();
            if (response.ok && Array.isArray(data.reviews)) {
                setReviews(data.reviews.map((review) => ({
                    id: review.id,
                    bookTitle: review.book_title || "Untitled book",
                    review: review.review || "",
                    rating: Number(review.rating) || 0,
                    status: review.status || "Pending",
                })));
            } else {
                setReviews([]);
            }
        } catch (error) {
            console.error("Failed to load profile reviews:", error);
            setReviews([]);
        } finally {
            setReviewsLoading(false);
        }
    };

useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (!user) {
            setAvatarPickerVisible(false);
            setUserUid(null);
            setEmail("");
            setLoading(false);
            setCurrentUser(null);
            setRole(null);
            setReviews([]);
            setReviewsLoading(false);
            return;
        }

        setUserUid(user.uid);
        setCurrentUser(user);
        setEmail(user.email ?? "");
        setReviewsLoading(true);
        await loadProfile(user.uid);
        await loadReviews(user);

        try {
            const idToken = await user.getIdToken(true);
            const res = await axios.post("https://bibliomaniacs-ytnd.onrender.com/verify_token", { idToken });
            setRole(res.data.role);
        } catch (err) {
            console.error("Failed to fetch role:", err);
            setRole("user");
        }
    });

    return unsubscribe;
}, []);

const handleLogout = async () => {
    try {
        await signOut(auth);
        setCurrentUser(null);
        setRole(null);
        console.log("Logged out");
        router.push("/landingpage");
    } catch (error) {
        console.log("Logout Failed", error.message);
    }
};

const fullName = `${first_name} ${last_name}`.trim() || "Reader Profile";
const initials = `${first_name?.[0] || ""}${last_name?.[0] || ""}`.toUpperCase() || "R";
const selectedAvatar = AVATARS.find((avatar) => avatar.id === avatarId);
const approvedReviews = reviews.filter((review) => String(review.status).toLowerCase() === "approved");

if (loading) {
    return (
        <View className="flex-1 items-center justify-center bg-[#f5f8fc]" style={{ fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif" }}>
            <ActivityIndicator size="large" color="#2f6fae" />
            <Text className="mt-3 text-sm text-[#6d7f94]">Loading profile…</Text>
        </View>
    );
}

return (
        <ScrollView className="flex-1 bg-[#f5f8fc]" style={{ fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif" }} contentContainerStyle={{ paddingBottom: 40 }}>
          <View className="w-full max-w-[820px] self-center px-4 py-6 sm:px-7 sm:py-9">
            <View className="relative items-center rounded-[28px] border border-[#dce6f1] bg-white px-5 pb-6 pt-7 shadow-sm sm:px-10 sm:pb-8">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Edit profile"
                onPress={() => openModal("profile")}
                className="absolute right-4 top-4 flex-row items-center gap-2 rounded-xl border border-[#d8e4f1] bg-white px-3 py-2 sm:right-6 sm:top-6"
              >
                <Ionicons name="create-outline" size={17} color="#2f6fae" />
                <Text className="text-sm font-semibold text-[#2f6fae]">Edit profile</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Choose a profile picture"
                accessibilityHint="Opens the profile picture picker"
                onPress={() => setAvatarPickerVisible(true)}
                className="mb-4 h-28 w-28 items-center justify-center rounded-full border-[5px] border-[#d5e5f6] bg-[#eaf2fb] shadow-sm"
                style={{ cursor: "pointer" }}
              >
                {selectedAvatar ? (
                  <AvatarArtwork avatar={selectedAvatar} size={100} />
                ) : (
                  <Text className="text-3xl font-extrabold tracking-wide text-[#326da8]">{initials}</Text>
                )}
                <View className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-[#2f6fae] p-1.5">
                  <Ionicons name="camera-outline" size={15} color="white" />
                </View>
              </Pressable>
              <Text className="text-center text-3xl font-extrabold tracking-tight text-[#173b63]">{fullName}</Text>
              <Text className="mt-1 text-sm text-[#6d7f94]">{email || "Reader profile"}</Text>
              <View className="mt-2 rounded-full bg-[#eaf2fb] px-3 py-1">
                <Text className="text-xs font-semibold text-[#496b8e]">
                  {role === "admin" ? "Bibliomaniacs Admin" : "Bibliomaniacs Reviewer"}
                </Text>
              </View>

              {role !== "admin" && (
                <View className="mt-5 w-full items-center">
                  <View className="mb-2 flex-row items-center gap-3">
                    <Text className="text-xs font-bold uppercase tracking-[0.13em] text-[#657a92]">Favorite genres</Text>
                    {genres.length > 0 && (
                      <Pressable accessibilityRole="button" onPress={() => openModal("genres")}>
                        <Text className="text-xs font-semibold text-[#2f6fae]">Edit genres</Text>
                      </Pressable>
                    )}
                  </View>
                  {genres.length ? (
                    <View className="flex-row flex-wrap justify-center gap-2">
                      {genres.map((genre) => (
                        <View key={genre} className="rounded-full border border-[#d4e2f1] bg-[#f1f6fc] px-3.5 py-1.5">
                          <Text className="text-xs font-semibold text-[#3d6691]">{genre}</Text>
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Pressable onPress={() => openModal("genres")} className="rounded-full border border-dashed border-[#b7cce3] px-3.5 py-1.5">
                      <Text className="text-xs font-medium text-[#587493]">Add your favorite genres</Text>
                    </Pressable>
                  )}
                </View>
              )}
            </View>

            {saveMessage ? (
              <View accessibilityRole="alert" className="mt-4 rounded-xl border border-[#c9dcef] bg-[#edf5fc] px-4 py-3">
                <Text className="text-sm font-semibold text-[#245b91]">{saveMessage}</Text>
              </View>
            ) : null}

            <View className="mt-7">
              <View className="mb-3 flex-row items-end justify-between">
                <View>
                  <Text className="text-xs font-bold uppercase tracking-[0.14em] text-[#587493]">On the bookshelf</Text>
                  <Text className="mt-1 text-xl font-bold text-[#173b63]">Book showcase</Text>
                </View>
              </View>
              <View className="flex-row overflow-hidden rounded-2xl border border-[#d8e4f1] bg-white p-4 shadow-sm sm:p-5">
                <View className="flex-1 justify-center pr-3 sm:pr-6">
                  <View className="mb-2 self-start rounded-full bg-[#eaf2fb] px-3 py-1">
                    <Text className="text-[11px] font-bold uppercase tracking-wide text-[#496b8e]">Featured read</Text>
                  </View>
                  <Text className="text-lg font-bold text-[#1f426b]">Your book showcase</Text>
                  <Text className="mt-2 text-sm leading-5 text-[#65778b]">Share a book you’re reading now or one you’d recommend to a friend.</Text>
                  <Pressable onPress={() => openModal("profile")} className="mt-4 flex-row items-center gap-1.5 self-start">
                    <Text className="text-sm font-bold text-[#2f6fae]">Personalize your profile</Text>
                    <Ionicons name="chevron-forward" size={15} color="#2f6fae" />
                  </Pressable>
                </View>
                <View className="h-36 w-28 items-center justify-center rounded-xl border border-[#eadfc9] bg-[#fbf4e7] sm:h-40 sm:w-32">
                  <View className="h-24 w-16 items-center justify-center rounded-md border-l-[5px] border-[#9a8050] bg-[#d7c49d] shadow-sm sm:h-28 sm:w-[76px]">
                    <Ionicons name="book-outline" size={28} color="#6f5b37" />
                    <Text className="mt-2 px-1 text-center text-[9px] font-bold uppercase tracking-wide text-[#6f5b37]">Your pick</Text>
                  </View>
                </View>
              </View>
            </View>

            <View className="mt-7">
              <View className="mb-3 flex-row items-end justify-between">
                <View>
                  <Text className="text-xs font-bold uppercase tracking-[0.14em] text-[#587493]">From this reader</Text>
                  <Text className="mt-1 text-xl font-bold text-[#173b63]">Reviews by {first_name || "you"}</Text>
                </View>
                <Pressable onPress={() => router.push("/myreviews")} className="flex-row items-center gap-1 py-1">
                  <Text className="text-sm font-semibold text-[#2f6fae]">All reviews</Text>
                  <Ionicons name="chevron-forward" size={15} color="#2f6fae" />
                </Pressable>
              </View>

              {reviewsLoading ? (
                <View className="items-center rounded-2xl border border-[#dce6f1] bg-white py-8">
                  <ActivityIndicator color="#2f6fae" />
                  <Text className="mt-2 text-sm text-[#6d7f94]">Loading reviews…</Text>
                </View>
              ) : approvedReviews.length ? (
                <View className="flex-row flex-wrap gap-4">
                  {approvedReviews.slice(0, 4).map((review, index) => (
                    <Pressable key={review.id || `${review.bookTitle}-${index}`} onPress={() => router.push("/myreviews")} className="w-full overflow-hidden rounded-2xl border border-[#dce6f1] bg-white p-4 shadow-sm sm:w-[48%]">
                      <View className="flex-row gap-4">
                        <View className={`h-32 w-[88px] shrink-0 items-center justify-center rounded-xl border border-white ${index % 2 === 0 ? "bg-[#f5ead8]" : "bg-[#e5effa]"}`}>
                          <Ionicons name="book-outline" size={30} color="#5b7694" />
                          <Text className="mt-2 px-2 text-center text-[9px] font-bold text-[#496b8e]">{review.bookTitle}</Text>
                        </View>
                        <View className="flex-1">
                          <View className="flex-row items-center gap-1">
                            <Ionicons name="star" size={14} color="#c28d24" />
                            <Text className="text-xs font-bold text-[#8a6b2e]">{review.rating ? review.rating.toFixed(1) : "Reviewed"}</Text>
                          </View>
                          <Text numberOfLines={2} className="mt-2 text-base font-bold leading-5 text-[#1f426b]">{review.bookTitle}</Text>
                          <Text numberOfLines={4} className="mt-2 text-sm leading-5 text-[#65778b]">{review.review || "A book worth sharing with other readers."}</Text>
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <View className="items-center rounded-2xl border border-dashed border-[#cbd9e8] bg-white px-5 py-8 text-center">
                  <Ionicons name="chatbubble-ellipses-outline" size={26} color="#7692ae" />
                  <Text className="mt-2 text-base font-semibold text-[#365b83]">Your reviews will show up here</Text>
                  <Text className="mt-1 text-center text-sm text-[#6d7f94]">Approved reviews give other readers a peek at what you enjoyed.</Text>
                </View>
              )}
            </View>

            <View className="mt-7 rounded-2xl border border-[#dce6f1] bg-white p-5">
              <View className="flex-row items-center justify-between gap-3">
                <Text className="text-base font-bold text-[#1f426b]">Account details</Text>
                <Pressable accessibilityRole="button" onPress={() => openModal("details")} className="rounded-xl border border-[#d8e4f1] px-3 py-2">
                  <Text className="text-sm font-semibold text-[#2f6fae]">Edit Details</Text>
                </Pressable>
              </View>
              <View className="mt-3 flex-row flex-wrap gap-x-8 gap-y-3">
                <View className="min-w-[140px] flex-1">
                  <Text className="text-xs font-semibold uppercase tracking-wide text-[#7b8a9b]">Phone</Text>
                  <Text className="mt-1 text-sm text-[#4a6686]">{phone || "Not added"}</Text>
                </View>
                {role !== "admin" && (
                  <>
                    <View className="min-w-[100px] flex-1">
                      <Text className="text-xs font-semibold uppercase tracking-wide text-[#7b8a9b]">Grade</Text>
                      <Text className="mt-1 text-sm text-[#4a6686]">{grade || "Not added"}</Text>
                    </View>
                    <View className="min-w-[140px] flex-1">
                      <Text className="text-xs font-semibold uppercase tracking-wide text-[#7b8a9b]">School</Text>
                      <Text className="mt-1 text-sm text-[#4a6686]">{school || "Not added"}</Text>
                    </View>
                  </>
                )}
              </View>
            </View>

            <Pressable onPress={handleLogout} className="mt-5 self-center rounded-xl px-4 py-2">
              <Text className="text-sm font-semibold text-[#657a92]">Log out</Text>
            </Pressable>
          </View>

            <AvatarPickerModal
                visible={avatarPickerVisible}
                selectedId={avatarId}
                initials={initials}
                onClose={() => setAvatarPickerVisible(false)}
                onSelect={selectAvatar}
            />
            <Modal
                transparent
                animationType="slide"
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View className="modalBackdrop">
                    <View className="modalCard">
                        <ScrollView
                            className="modalScroll"
                            contentContainerStyle={{ paddingTop: 12, paddingBottom: 24 }}
                        >
                            <Text className="modalTitle">{editMode === "genres" ? "Favorite Genres" : editMode === "details" ? "Edit Details" : "Edit Profile"}</Text>

                            {editMode === "profile" && (<>
                            <Text className="inputLabel">Name</Text>
                            <View className="flex-row gap-3 mb-2">
                                <TextInput
                                    className="modalInput flex-1"
                                    placeholder="First name"
                                    value={editFirstName}
                                    onChangeText={setEditFirstName}
                                />

                                <TextInput
                                    className="modalInput flex-1"
                                    placeholder="Last name"
                                    value={editLastName}
                                    onChangeText={setEditLastName}
                                />
                            </View>

                            <Text className="inputLabel">Email</Text>
                            <View pointerEvents="none">
                                <TextInput
                                    className="modalInput modalInputDisabled"
                                    value={email}
                                    editable={false}
                                    focusable={false}
                                />
                            </View>
                            </>)}
                            {editMode !== "genres" && (<>
                            <Text className="inputLabel">Phone Number</Text>
                            <TextInput
                                className="modalInput"
                                value={editPhone}
                                keyboardType="phone-pad"
                                maxLength={14}
                                onChangeText={(text) => {
                                    const cleaned = text.replace(/\D/g, "");
                                    let formatted = cleaned;
                                    if (cleaned.length > 3 && cleaned.length <= 6) {
                                        formatted = `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
                                    } else if (cleaned.length > 6) {
                                        formatted = `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
                                    }
                                    setEditPhone(formatted);
                                }}
                            />

                            {role !== "admin" && (
                                <>
                                    <Text className="inputLabel">Grade Level</Text>
                                    <ScrollView
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                        className="gradeRow"
                                    >
                                        {gradeOptions.map((level) => (
                                            <Pressable
                                                key={level}
                                                className={`gradeOption ${editGrade === level ? "gradeOptionActive" : ""}`}
                                                onPress={() => setEditGrade(level)}
                                            >
                                                <Text className={`gradeText ${editGrade === level ? "gradeTextActive" : ""}`}>
                                                    {level}
                                                </Text>
                                            </Pressable>
                                        ))}
                                    </ScrollView>

                                    <Text className="inputLabel">School</Text>
                                    <TextInput
                                        className="modalInput"
                                        value={editSchool}
                                        onChangeText={setEditSchool}
                                    />

                                </>
                            )}
                            </>)}
                            {role !== "admin" && editMode !== "details" && (<>
                                    <Text className="inputLabel">Favorite Genres</Text>
                                    <Pressable
                                        className="dropdownBtn"
                                        onPress={() => setGenreDropdownOpen(!genreDropdownOpen)}
                                    >
                                        <Text className="dropdownBtnText">
                                            {editGenres.length ? editGenres.join(", ") : "Select genres"}
                                        </Text>
                                    </Pressable>

                                    {genreDropdownOpen && (
                                        <View className="dropdownList">
                                            <ScrollView className="dropdownScroll">
                                                {GENRE_OPTIONS.map((genre) => (
                                                    <Pressable
                                                        key={genre}
                                                        className="dropdownItem"
                                                        onPress={() => toggleGenre(genre)}
                                                    >
                                                        <Text className="dropdownItemText">{genre}</Text>
                                                        <View
                                                            className={`checkbox ${editGenres.includes(genre)
                                                                ? "checkboxChecked"
                                                                : "checkboxUnchecked"
                                                                }`}
                                                        />
                                                    </Pressable>
                                                ))}
                                            </ScrollView>
                                        </View>
                                    )}
                                </>
                            )}

                            {saveError ? (
                                <Text accessibilityRole="alert" className="mt-4 text-sm font-medium text-red-700">{saveError}</Text>
                            ) : null}

                            <View className="buttonRow mt-4">
                                <Pressable
                                    className={`primaryBtn flex-1 ${savingProfile ? "opacity-60" : ""}`}
                                    onPress={saveProfile}
                                    disabled={savingProfile}
                                    accessibilityState={{ disabled: savingProfile }}
                                >
                                    <Text className="primaryText text-center">{savingProfile ? "Saving…" : "Save"}</Text>
                                </Pressable>

                                <Pressable
                                    className="secondaryBtn flex-1"
                                    onPress={() => setModalVisible(false)}
                                >
                                    <Text className="secondaryText text-center">Cancel</Text>
                                </Pressable>
                            </View>

                        </ScrollView>
                    </View>
                </View>
            </Modal>

        </ScrollView>
    );
}
