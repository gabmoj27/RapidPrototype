import React, { useEffect } from "react";
import { Modal, Platform, Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle, Ellipse, Path } from "react-native-svg";

// IDs are stored in the user document so artwork can change without changing profiles.
export const AVATARS = [
  { id: "fox", name: "Fox", background: "#fce6cc", fur: "#db7935", light: "#fff0d9", ears: "point" },
  { id: "cat", name: "Cat", background: "#e5dffa", fur: "#8975bb", light: "#eee8ff", ears: "point" },
  { id: "bear", name: "Bear", background: "#dcebdc", fur: "#996747", light: "#e9c6a0", ears: "round" },
  { id: "rabbit", name: "Rabbit", background: "#fce0e8", fur: "#e7b9ac", light: "#fff0e8", ears: "long" },
  { id: "owl", name: "Owl", background: "#dcebf9", fur: "#9978a7", light: "#f4dfb9", ears: "point" },
  { id: "panda", name: "Panda", background: "#d9eee9", fur: "#f3f1e9", light: "#ffffff", ears: "round" },
  { id: "frog", name: "Frog", background: "#e8efc9", fur: "#78a950", light: "#d3e9a3", ears: "eyes" },
  { id: "dog", name: "Dog", background: "#f9e7d4", fur: "#c58c56", light: "#f6d8ae", ears: "floppy" },
];

export function AvatarArtwork({ avatar, size = 88 }) {
  if (!avatar) return null;
  const { id, background, fur, light, ears } = avatar;
  const dark = "#343044";
  const earColor = id === "panda" ? dark : fur;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>
      <Circle cx="50" cy="50" r="50" fill={background} />
      {ears === "point" && (
        <>
          <Path d="M20 43 L18 15 Q19 12 23 15 L40 30 M60 30 L77 15 Q82 12 82 18 L80 43" fill={fur} />
          <Path d="M24 33 L23 21 L35 32 M65 32 L77 21 L76 33" fill="#e5a19a" />
        </>
      )}
      {ears === "round" && (
        <>
          <Circle cx="26" cy="29" r="14" fill={earColor} />
          <Circle cx="74" cy="29" r="14" fill={earColor} />
          <Circle cx="26" cy="29" r="7" fill="#d99e91" />
          <Circle cx="74" cy="29" r="7" fill="#d99e91" />
        </>
      )}
      {ears === "long" && (
        <>
          <Ellipse cx="35" cy="25" rx="9" ry="23" fill={fur} rotation="-12" origin="35,25" />
          <Ellipse cx="65" cy="25" rx="9" ry="23" fill={fur} rotation="12" origin="65,25" />
          <Ellipse cx="35" cy="23" rx="4" ry="15" fill="#e5a19a" rotation="-12" origin="35,23" />
          <Ellipse cx="65" cy="23" rx="4" ry="15" fill="#e5a19a" rotation="12" origin="65,23" />
        </>
      )}
      {ears === "floppy" && (
        <>
          <Ellipse cx="23" cy="46" rx="12" ry="23" fill="#98633e" rotation="18" origin="23,46" />
          <Ellipse cx="77" cy="46" rx="12" ry="23" fill="#98633e" rotation="-18" origin="77,46" />
        </>
      )}
      {ears === "eyes" && (
        <>
          <Circle cx="31" cy="35" r="14" fill={fur} />
          <Circle cx="69" cy="35" r="14" fill={fur} />
        </>
      )}
      <Ellipse cx="50" cy="55" rx="33" ry="30" fill={fur} />
      {id === "panda" && (
        <>
          <Ellipse cx="36" cy="49" rx="10" ry="12" fill={dark} rotation="25" origin="36,49" />
          <Ellipse cx="64" cy="49" rx="10" ry="12" fill={dark} rotation="-25" origin="64,49" />
        </>
      )}
      {id === "owl" ? (
        <>
          <Circle cx="36" cy="49" r="16" fill={light} />
          <Circle cx="64" cy="49" r="16" fill={light} />
        </>
      ) : (
        <Ellipse cx="50" cy="66" rx="19" ry="13" fill={light} />
      )}
      <Circle cx="36" cy="49" r="4" fill={dark} />
      <Circle cx="64" cy="49" r="4" fill={dark} />
      <Circle cx="37" cy="48" r="1.2" fill="#fff" />
      <Circle cx="65" cy="48" r="1.2" fill="#fff" />
      {id === "owl" ? (
        <Path d="M44 60 L56 60 L50 70 Z" fill="#d59539" />
      ) : (
        <>
          <Path d="M45 60 Q50 57 55 60 L50 65 Z" fill={dark} />
          <Path d="M42 67 Q50 75 58 67" fill="none" stroke={dark} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}

export default function AvatarPickerModal({ visible, selectedId, initials = "R", onClose, onSelect }) {
  const { width } = useWindowDimensions();
  const artworkSize = Math.max(24, Math.min(64, Math.floor((Math.min(width - 32, 460) - 40) / 4) - 10));
  useEffect(() => {
    if (!visible || Platform.OS !== "web" || typeof document === "undefined") return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [visible, onClose]);

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center px-4">
        <Pressable
          accessibilityLabel="Close profile picture picker"
          onPress={onClose}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(23, 44, 68, 0.48)" }}
        />
        <View
          accessibilityViewIsModal
          className="w-full max-w-[460px] rounded-[24px] border border-[#dce6f1] bg-white p-5 shadow-lg"
          style={{ maxHeight: "90%" }}
        >
          <View className="mb-4 flex-row items-center justify-between">
            <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-[#173b63]">
              Choose a Profile Picture
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              className="ml-2 items-center justify-center rounded-full bg-[#eaf2fb] p-2"
              style={{ cursor: "pointer" }}
            >
              <Ionicons name="close" size={20} color="#326da8" />
            </Pressable>
          </View>
          <ScrollView bounces={false} contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center" }}>
            {[{ id: null, name: "Initials" }, ...AVATARS].map((avatar) => {
              const selected = selectedId === avatar.id;
              return (
                <View key={avatar.id ?? "initials"} style={{ width: "25%", alignItems: "center", paddingVertical: 5 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={avatar.name}
                    accessibilityState={{ selected }}
                    onPress={() => onSelect(avatar.id)}
                    style={{ alignItems: "center", cursor: "pointer" }}
                  >
                    <View style={{ padding: 3, borderWidth: 2, borderRadius: 40, borderColor: selected ? "#2f6fae" : "transparent" }}>
                      {avatar.id ? (
                        <AvatarArtwork avatar={avatar} size={artworkSize} />
                      ) : (
                        <View className="items-center justify-center rounded-full bg-[#eaf2fb]" style={{ width: artworkSize, height: artworkSize }}>
                          <Text className="font-bold text-[#326da8]">{initials}</Text>
                        </View>
                      )}
                    </View>
                    <Text numberOfLines={1} className="mt-1 text-xs font-semibold text-[#365b83]">{avatar.name}</Text>
                  </Pressable>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
