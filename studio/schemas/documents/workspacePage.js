import { FaBuilding } from "react-icons/fa";

export default {
  name: "workspacePage",
  type: "document",
  title: "Workspace Page",
  __experimental_actions: ["create", "update", "publish"],
  icon: FaBuilding,
  fields: [
    {
      name: "title",
      type: "string",
      title: "Title",
      initialValue: "Workspace",
      hidden: true,
    },
    {
      name: "heroEyebrow",
      type: "string",
      title: "Hero eyebrow",
      initialValue: "Awesome Inc Workspace",
    },
    {
      name: "heroTitle",
      type: "string",
      title: "Hero title",
      initialValue: "Get Your Best Work Done Here",
    },
    {
      name: "heroLead",
      type: "text",
      title: "Hero lead",
      rows: 3,
    },
    {
      name: "heroStats",
      type: "text",
      title: "Hero stats",
      rows: 2,
    },
    {
      name: "storyEyebrow",
      type: "string",
      title: "Story eyebrow",
      initialValue: "Our Mission",
    },
    {
      name: "storyTitle",
      type: "string",
      title: "Story title",
      initialValue: "Help People Pursue Their Definition of Awesome",
    },
    {
      name: "storyBody",
      type: "text",
      title: "Story body",
      rows: 4,
    },
    {
      name: "videoUrl",
      type: "url",
      title: "Tour video",
      description: "A YouTube link for the See the Space video.",
    },
    {
      name: "startupsImage",
      type: "image",
      title: "Startups photo",
      options: { hotspot: true },
    },
    {
      name: "coworkingImage",
      type: "image",
      title: "Coworking photo",
      options: { hotspot: true },
    },
    {
      name: "privateOfficeImage",
      type: "image",
      title: "Private office photo",
      options: { hotspot: true },
    },
    {
      name: "conferenceImage",
      type: "image",
      title: "Conference room photo",
      options: { hotspot: true },
    },
    {
      name: "eventsImage",
      type: "image",
      title: "Events photo",
      options: { hotspot: true },
    },
  ],
};
