// js/api.js
import { sb } from "./supabaseClient.js";
import { getClientId } from "./clientId.js";

export async function fetchQuestions(){
  const { data, error } = await sb.from("questions").select("*").order("created_at",{ascending:true});
  if(error) throw error;
  return data||[];
}
export async function createQuestion(q){const { error }=await sb.from("questions").insert(q); if(error) throw error;}
export async function deleteQuestion(id){const { error }=await sb.from("questions").delete().eq("id",id); if(error) throw error;}
export async function seedQuestions(seed){const { error }=await sb.from("questions").insert(seed); if(error) throw error;}
export async function exportQuestions(){return await fetchQuestions();}
export async function importQuestions(list){const { error }=await sb.from("questions").insert(list); if(error) throw error;}

export async function saveAttempt({total,correct,accuracy,time_taken,answers}){
  const client_id=getClientId();
  const { data, error } = await sb.from("attempts").insert({client_id,total,correct,accuracy,time_taken}).select().single();
  if(error) throw error;

  const payload = answers.map(a=>({attempt_id:data.id,question_id:a.question_id,user_index:a.user_index,is_correct:a.is_correct}));
  const { error: e2 } = await sb.from("attempt_answers").insert(payload);
  if(e2) throw e2;

  return data.id;
}
export async function fetchAttemptsForThisDevice(){
  const client_id=getClientId();
  const { data, error } = await sb.from("attempts").select("*").eq("client_id",client_id).order("created_at",{ascending:true});
  if(error) throw error;
  return data||[];
}
