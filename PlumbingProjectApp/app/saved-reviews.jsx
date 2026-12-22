import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { setReviewSaved, useSavedReviews } from "../components/savedReviewStore";

export default function SavedReviewsPage() {
  const reviews = useSavedReviews();
  const [selectedId, setSelectedId] = useState(null);
  const selected = reviews.find((item) => String(item.id) === selectedId);

  const unsave = (item) => {
    setReviewSaved(item, false);
    if (String(item.id) === selectedId) setSelectedId(null);
  };

  return (
    <ScrollView className="flex-1 bg-[#f5f8fc]" contentContainerStyle={{ paddingBottom: 40 }}>
      <View className="w-full max-w-[820px] self-center px-4 py-6 sm:px-7 sm:py-9">
        <Text accessibilityRole="header" className="text-3xl font-extrabold text-[#173b63]">Saved reviews</Text>
        <Text className="mb-5 mt-1 text-sm text-[#65778b]">Community reviews you bookmarked on this device.</Text>

        {selected ? (
          <View>
            <Pressable accessibilityRole="button" onPress={() => setSelectedId(null)} className="mb-4 flex-row items-center gap-2 self-start">
              <Ionicons name="arrow-back" size={18} color="#2f6fae" />
              <Text className="font-semibold text-[#2f6fae]">Back to saved reviews</Text>
            </Pressable>
            <View className="rounded-2xl border border-[#dce6f1] bg-white p-5">
              {selected.isExample && <Text className="mb-2 text-xs font-bold text-[#65778b]">EXAMPLE REVIEW</Text>}
              <Text accessibilityRole="header" className="text-2xl font-bold text-[#173b63]">{selected.title}</Text>
              {!!selected.author && <Text className="mt-1 text-sm text-[#65778b]">By {selected.author}</Text>}
              {!!selected.reviewer && <Text className="mt-2 text-sm font-semibold text-[#365b83]">Reviewed by {selected.reviewer}</Text>}
              {!!selected.rating && <Text className="mt-2 text-sm font-semibold text-[#93691e]">{selected.rating} / 5 stars</Text>}
              <Text className="mt-4 text-base leading-6 text-[#365b83]">{selected.review}</Text>
              <Pressable accessibilityRole="button" onPress={() => unsave(selected)} className="mt-5 flex-row items-center gap-2 self-start">
                <Ionicons name="bookmark" size={18} color="#2f6fae" />
                <Text className="font-semibold text-[#2f6fae]">Unsave review</Text>
              </Pressable>
            </View>
          </View>
        ) : reviews.length === 0 ? (
          <View className="items-center rounded-2xl border border-dashed border-[#cbd9e8] bg-white px-5 py-10">
            <Ionicons name="bookmark-outline" size={32} color="#7692ae" />
            <Text className="mt-3 text-lg font-bold text-[#365b83]">No saved reviews yet</Text>
            <Text className="mt-1 text-center text-sm text-[#65778b]">Bookmark a community review in Explorer to find it here later.</Text>
          </View>
        ) : (
          reviews.map((item) => (
            <View key={item.id} className="mb-3 rounded-2xl border border-[#dce6f1] bg-white p-5">
              {item.isExample && <Text className="mb-2 text-xs font-bold text-[#65778b]">EXAMPLE REVIEW</Text>}
              <Text className="text-xl font-bold text-[#173b63]">{item.title}</Text>
              {!!item.author && <Text className="mt-1 text-sm text-[#65778b]">By {item.author}</Text>}
              {!!item.reviewer && <Text className="mt-1 text-sm text-[#365b83]">Reviewed by {item.reviewer}</Text>}
              {!!item.rating && <Text className="mt-2 text-sm font-semibold text-[#93691e]">{item.rating} / 5 stars</Text>}
              <Text numberOfLines={3} className="mt-3 text-base leading-6 text-[#365b83]">{item.review}</Text>
              <View className="mt-4 flex-row flex-wrap gap-4">
                <Pressable accessibilityRole="button" onPress={() => setSelectedId(String(item.id))}>
                  <Text className="font-semibold text-[#2f6fae]">View review</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => unsave(item)}>
                  <Text className="font-semibold text-[#65778b]">Unsave</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
